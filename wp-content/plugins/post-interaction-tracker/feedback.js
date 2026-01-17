document.addEventListener("DOMContentLoaded", function () {
    console.log("Feedback JS loaded successfully");

    const article = document.querySelector("article");
    if (!article) {
        console.log("No article found on this page.");
        return;
    }

    const postId = article.getAttribute("id")?.replace("post-", "");
    if (!postId) {
        console.log("Post ID not found.");
        return;
    }

    const container = document.createElement("div");
    container.style.marginTop = "20px";
    container.innerHTML = `
        <div style="padding:15px;border:1px solid #ccc;border-radius:5px;">
            <strong>Was this article helpful?</strong><br><br>
            <button id="feedback-yes">👍 Yes</button>
            <button id="feedback-no">👎 No</button>
        </div>
    `;

    article.appendChild(container);

    document.getElementById("feedback-yes").addEventListener("click", () => submitFeedback("yes"));
    document.getElementById("feedback-no").addEventListener("click", () => submitFeedback("no"));

    function submitFeedback(response) {
        fetch("/wp-json/post-feedback/v1/submit", {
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
            .catch(err => console.error("Error:", err));
    }
});
