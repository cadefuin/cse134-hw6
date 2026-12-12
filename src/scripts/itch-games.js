const ITCH_API_URL = '/gamedev/games.json';
const FETCH_TIMEOUT_MS = 8000;
const COMPACT_STORAGE_KEY = 'games-compact';

/* --- Storage helpers (read and write fail independently) --- */

function loadCompactPreference() {
    const fallback = true; // default when nothing valid is saved
    try {
        const saved = localStorage.getItem(COMPACT_STORAGE_KEY);
        if (saved === 'true' || saved === 'false') {
            return saved === 'true';
        }
    } catch (error) {
        console.error('Could not read compact preference:', error);
    }
    return fallback;
}

function saveCompactPreference(compact) {
    try {
        localStorage.setItem(COMPACT_STORAGE_KEY, compact ? 'true' : 'false');
    } catch (error) {
        console.error('Could not save compact preference:', error);
    }
}

/* --- Errors --- */

class GamesError extends Error {
    constructor(kind, httpStatus = null) {
        super(kind);
        this.kind = kind; // 'timeout' | 'network' | 'http' | 'parse' | 'invalid'
        this.httpStatus = httpStatus;
    }
}

function messageForError(error) {
    if (!(error instanceof GamesError)) {
        return 'Something went wrong. Please try again.';
    }

    switch (error.kind) {
        case 'timeout':
            return 'The request timed out. Please try again.';
        case 'network':
            return 'Network error. Check your internet connection and try again.';
        case 'http':
            if (error.httpStatus === 429) {
                return 'Too many requests. Wait a moment and try again.';
            }
            if (error.httpStatus >= 500) {
                return `The server is having problems (error ${error.httpStatus}). Try again later.`;
            }
            return `The request failed (error ${error.httpStatus}). Please try again.`;
        case 'parse':
            return 'The server sent a response that could not be read. Please try again.';
        case 'invalid':
            return 'The server sent game data in an unexpected format. Please try again.';
        default:
            return 'Something went wrong. Please try again.';
    }
}

/* --- Component --- */

class ItchGames extends HTMLElement {
    static get observedAttributes() {
        return ['compact', 'status'];
    }

    constructor() {
        super();
        this.games = [];
        this.fetching = false;
        this.built = false;
    }

    connectedCallback() {
        if (!this.built) {
            this.build();
            this.games = this.readFallbackGames();
        }

        if (!this.hasAttribute('status')) {
            this.setAttribute('status', 'Idle');
        }

        this.toggleAttribute('compact', loadCompactPreference());

        this.renderGames();
        this.renderStatus();
        this.loadGames();
    }

    attributeChangedCallback(name, oldValue, newValue) {
        if (!this.built || oldValue === newValue) return;

        if (name === 'compact') {
            this.renderGames();
        } else if (name === 'status') {
            this.renderStatus();
        }
    }

    /* --- Building the interface (runs once) --- */

    build() {
        this.statusMessage = document.createElement('p');
        this.statusMessage.setAttribute('role', 'status');
        this.statusMessage.setAttribute('aria-live', 'polite');

        this.retryButton = document.createElement('button');
        this.retryButton.type = 'button';
        this.retryButton.textContent = 'Try again';
        this.retryButton.hidden = true;
        this.retryButton.addEventListener('click', () => this.loadGames());

        this.list = this.querySelector('ul') ?? document.createElement('ul');

        this.append(this.list, this.statusMessage, this.retryButton);
        this.built = true;
    }

    /* --- Rendering --- */

    renderGames() {
        const compact = this.hasAttribute('compact');
        const items = this.games.map((game) => {
            const li = document.createElement('li');
            li.className = 'game';

            // the whole card is one link to the game page
            const link = document.createElement('a');
            link.href = game.url;
            link.target = '_blank';
            link.rel = 'noopener';

            if (game.cover) {
                const img = document.createElement('img');
                img.src = game.cover;
                // in compact mode the image is the only thing identifying the game
                img.alt = compact ? game.title : '';
                img.loading = 'lazy';
                link.append(img);
            }

            // full mode: title, then description
            // compact mode: title only if there's no cover image to show instead
            if (!compact || !game.cover) {
                const title = document.createElement('h2');
                title.textContent = game.title;
                link.append(title);
            }

            if (!compact && game.tagline) {
                const tagline = document.createElement('p');
                tagline.textContent = game.tagline;
                link.append(tagline);
            }

            // image always last

            li.append(link);
            return li;
        });

        this.list.replaceChildren(...items);
    }

    renderStatus() {
        this.statusMessage.textContent = `Status: ${this.getAttribute('status') ?? ''}`;
    }

    setBusy(busy) {
        this.setAttribute('aria-busy', busy ? 'true' : 'false');
        this.retryButton.disabled = busy;
    }

    /* --- Fetching --- */

    // returns validated game information or throws a GamesError
    validateGames(data) {
        if (!Array.isArray(data)) throw new GamesError('invalid');

        return data.map((game) => {
            if (
                !game ||
                typeof game.title !== 'string' ||
                typeof game.url !== 'string'
            ) {
                throw new GamesError('invalid');
            }
            return {
                title: game.title,
                url: game.url,
                cover: typeof game.cover === 'string' ? game.cover : null,
                tagline: typeof game.tagline === 'string' ? game.tagline : '',
            };
        });
    }

    async fetchGames() {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

        let response;
        try {
            response = await fetch(ITCH_API_URL, { signal: controller.signal });
        } catch (error) {
            throw new GamesError(error.name === 'AbortError' ? 'timeout' : 'network');
        } finally {
            clearTimeout(timer);
        }

        if (!response.ok) throw new GamesError('http', response.status);

        let data;
        try {
            data = await response.json();
        } catch {
            throw new GamesError('parse');
        }

        return this.validateGames(data);
    }

    async loadGames() {
        if (this.fetching) return;
        this.fetching = true;
        this.setBusy(true);
        this.retryButton.hidden = true;
        this.setAttribute('status', 'Fetching games…');

        try {
            this.games = await this.fetchGames();
            this.renderGames();
            this.setAttribute(
                'status',
                this.games.length
                    ? `Loaded ${this.games.length} game${this.games.length === 1 ? '' : 's'}`
                    : 'No games found'
            );
        } catch (error) {
            console.error('Could not load games:', error);
            this.setAttribute(
                'status',
                messageForError(error) + (this.games.length ? ' Showing a saved selection instead.' : '')
            );
            this.retryButton.hidden = false;
        } finally {
            this.fetching = false;
            this.setBusy(false);
        }
    }

    readFallbackGames() {
        try {
            const raw = this.dataset.fallback;
            return raw ? this.validateGames(JSON.parse(raw)) : [];
        } catch (error) {
            console.error('Could not read fallback games:', error);
            return [];
        }
    }

    /* --- External control: toggle compact view --- */

    
    toggleCompact() {
        const compact = this.toggleAttribute('compact');
        saveCompactPreference(compact);
    }
}

customElements.define('itch-games', ItchGames);

const toggle = document.getElementById('compact-toggle');
if (toggle) {
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
        document.querySelector('itch-games')?.toggleCompact();
    });
}