// VALIDATION AND FEEDBACK
const infoMessage = document.getElementById("comments-info");

// ERROR HISTORY
let form_errors = [];


// Set custom validity message for a field based on its validity state
function setValidityMessage(field) {
    // clear validity state
    field.setCustomValidity("");

    // get field's corresponding error message element
    const errorMessage = field.nextElementSibling;

    // check validity state
    if (field.validity.valid) {

        // clear error message
        errorMessage.textContent = "";

        // comments: show info message, hide error message
        if (field.name == "comments") {
            infoMessage.style.display = "block";
            errorMessage.style.display = "none";

            // CHARACTER COUNT
            if (field.value.length == field.maxLength) {
                infoMessage.textContent = "Maximum length reached. (" + field.value.length + "/" + field.maxLength + ")";
            }
            else if (field.value.length > field.maxLength - 50) {
                infoMessage.textContent = "Approaching maximum length. (" + field.value.length + "/" + field.maxLength + ")";
            }
            else {
                infoMessage.textContent = "(" + field.value.length + "/" + field.maxLength + ")";
            }
        }

    } else {

        // comments: hide info message, show error message
        if (field.name === "comments") {
            infoMessage.style.display = "none";
            errorMessage.style.display = "block";
        }

        // missing required values
        if (field.validity.valueMissing) {
            if (field.name === "name") {
                field.setCustomValidity("Please enter your name.");
                errorMessage.textContent = "Please enter your name.";
            }
            else if (field.name === "email") {
                field.setCustomValidity("Please enter your email address.");
                errorMessage.textContent = "Please enter your email address.";
            }
            else if (field.name === "comments") {
                field.setCustomValidity("Please enter a comment.");
                errorMessage.textContent = "Please enter a comment.";
            }
        }
        // invalid email format
        else if (field.validity.typeMismatch) {
            field.setCustomValidity("Please enter a valid email address, like john@example.com.");
            errorMessage.textContent = "Please enter a valid email address, like john@example.com.";
        }
        // text below the minimum length
        else if (field.validity.tooShort) {
            field.setCustomValidity("Please use more than " + field.minLength + " characters. (" + field.value.length + "/" + field.maxLength + ")");
            errorMessage.textContent = "Please use more than " + field.minLength + " characters. (" + field.value.length + "/" + field.maxLength + ")";
        }
    }
}


// Input event listener for all input and textarea fields to validate on input
document.querySelectorAll("input, textarea").forEach((field) => {
    field.addEventListener("input", () => {
        setValidityMessage(field);
    });
});


// ERROR HISTORY
document.querySelector("button[type='submit']").addEventListener("click", (event) => {
    const form = event.target.form;
    if (!form.checkValidity()) {
        // record form error for each invalid field
        for (const field of form.querySelectorAll("input, textarea")) {
            if (!field.validity.valid) {
                setValidityMessage(field);
                form_errors.push("[" + field.name + "]: " + field.validationMessage);
            }
        }
    }
    else {
        // submit form error history as JSON string
        document.querySelector("input[name='form-errors']").value = JSON.stringify(form_errors);
    }
});