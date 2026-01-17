document.addEventListener("DOMContentLoaded", function () {
    console.log("Feedback system initializing...");

    const content = document.querySelector(".wp-block-post-content");

    if (!content) {
        console.log("Post content container not found.");
        return;
    }

    // Extract Post ID from body class
    const bodyClasses = document.body.className;
    const match = bodyClasses.match(/postid-(\d+)/);
    const postId = match ? match[1] : null;

    if (!postId) {
        console.log("Post ID not found.");
        return;
    }

    console.log("Detected Post ID:", postId);

    const feedbackContainer = document.createElement("div");
    feedbackContainer.style.marginTop = "30px";
    feedbackContainer.style.padding = "15px";
    feedbackContainer.style.border = "1px solid #ddd";
    feedbackContainer.style.borderRadius = "8px";
    feedbackContainer.style.textAlign = "center";
    feedbackContainer.style.backgroundColor = "#f9f9f9";

    feedbackContainer.innerHTML = `
        <p style="font-size:16px; margin-bottom:10px;">
            Was this article helpful?
        </p>
        <button id="feedback-yes" style="margin-right:10px; padding:8px 16px; cursor:pointer;">
            👍 Yes
        </button>
        <button id="feedback-no" style="padding:8px 16px; cursor:pointer;">
            👎 No
        </button>
    `;

    content.appendChild(feedbackContainer);

    const yesBtn = document.getElementById("feedback-yes");
    const noBtn = document.getElementById("feedback-no");

    yesBtn.addEventListener("click", function () {
        submitFeedback(postId, "yes");
    });

    noBtn.addEventListener("click", function () {
        submitFeedback(postId, "no");
    });

    console.log("Feedback buttons injected successfully");
});

function submitFeedback(postId, response) {
    console.log("Submitting feedback:", { postId, response });

    fetch(`/wp-json/post-feedback/v1/submit`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "X-WP-Nonce": wpApiSettings.nonce
        },
        body: JSON.stringify({
            post_id: postId,
            response: response
        })
        
    })
    .then(res => res.json())
    .then(data => {
        console.log("Server response:", data);
        alert("Thanks for your feedback!");
    })
    .catch(err => {
        console.error("Error submitting feedback:", err);
    });
}
