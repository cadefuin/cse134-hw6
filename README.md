# CSE 134B HW 6



## Build and Preview Instructions
Node Version: v26.13.1

### Astro Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |



## Rebuild Checks

- Shared Layout: Navbar and Footer
- Collection Source: /src/assets/gallery.json
- Collection Page: /src/pages/gallery



## Portfolio Walkthrough


### Question 1 — Visitor Task and Design Decisions

My site serves as a portfolio for those interested in looking at my game development and illustration works, likely linked on my social media platforms. A visitor would want to see a variety of works to get a sense of what I do and my skills.

Starting from the homepage, the user would see the Game Development and Gallery Previews, and they would likely click "See More" to get a better view of my works.

The Web Component is on the Game Development page to fetch games live from my itch.io page. This helps the content stay updated even when I am not actively working on the portfolio site.

The NavBar and Footer are defined as reusable components and applied to every page with Layout. This ensures the portfolio navigation is consistent, so the user can switch between the different categories of works with ease.

The generator produces all of the pages using the shared layouts, fully populated except for the Game Development page which fetches games from itch.io from the browser.


### Question 2 — Testing and Failure Recovery

Use your Part 3 checks to answer this question. Part 3 grades how the component works on your site. Part 4 grades how you explain that behavior and support it with evidence.

When the request succeeds, the visitor sees the page populated with the fetched game information (cover image, title, description) as well as a status message at the bottom stating how many games were successfully fetched. When it is blocked, the status message states the reason for blockage and offers a retry button. When it is unblocked and retried successfully, information will display as normal.

There is a noscript tag in gamedev/index.html that suggests the user to enable JavaScript to see the games. The user can still navigate to the Gallery page, which offers selected images served from the server itself.

### Question 3 — Technical Explanation

Progressive Enhancement is where the site is fully functional with basic technology (i.e. HTML), and additional CSS and JS enhances the user experience. Graceful Degradation is where the main application functionality requires things like JS, but alternative options like basic HTML are offered in case that functionality isn't supported.

- How do progressive enhancement and graceful degradation differ?
- Where does your site illustrate either approach? 

#### D. Performance

“How would you optimize the loading time for this page?”
- Pick a page on your site.
- What would you measure first?
- What change might the result lead you to make, and how would you check whether it helped?

### Question 4 — Respond to a Changed Requirement

“What would you add/change to your solution if you had more time?”

Choose one scenario.
- Explain both the **design decision** and the **technical approach*.
- What would change for the visitor or maintainer, and why?
- Which source files would you change, and what would the code, template, or data do differently?
- What tradeoff would the change introduce, and how would you test it? A written proposal is enough.

Scenarios
- **A. The API Is Frequently Unavailable.** How would you keep the page useful and make clear whether any displayed data is current? How would your component decide what to show when a request fails?
- **B. A Teammate Who Knows Markdown Needs to Add Entries.** How would you make that process easier? Where would you define the required fields, and how would you catch missing information?
- **C. Visitors Have Trouble Finding the Right Entry.** How would you improve the collection index or navigation? What would you change in the template, data, or browser code to make that happen?

### Question 5 — Evaluate an AI Code Review



“What actions have you personally taken on recent projects to increase maintainability of your code?” 

- Choose a short excerpt from your shared layout, collection template, or Web Component.
- Use an excerpt you’re comfortable sharing with the AI assistant and including in your submission.
- Give the assistant the excerpt and use this prompt:

> Review this code from my portfolio for maintainability. Suppose another developer needs to change or extend it next month. Identify one thing that already makes it easy to maintain and suggest one specific improvement. Explain the benefit, one tradeoff, and how I could verify that the behavior still works. Base your review on the code I shared, and tell me if you need more context.

- [ ] **Take a readable screenshot of the AI’s response and include it in your README.**
Use more than one screenshot if needed to show the full response. Check that the screenshots contain only material you’re comfortable including in your submission. Then answer:

- What did the AI recommend? Point to the code in your repository that supports or contradicts its reasoning.
- Would you adopt, revise, or reject the suggestion? Why? What would you test before making the change?

A written evaluation is enough. Your score reflects how well you check the recommendation against your code and explain your decision.