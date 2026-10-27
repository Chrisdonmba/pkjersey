document.addEventListener("DOMContentLoaded", () => {
    const jerseyForm = document.getElementById("jerseyForm");
    const submitBtn = document.getElementById("jerseySubmitBtn");
    const messageContainer = document.getElementById("jerseyFormMessage");

    if (!jerseyForm) return;

    jerseyForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        // --- 1. FRONTEND VALIDATION ---
        const league = document.getElementById("league").value.trim();
        const club = document.getElementById("club").value.trim();
        const name = document.getElementById("jerseyName").value.trim();
        const season = document.getElementById("season").value.trim();
        const price = document.getElementById("price").value.trim();

        if (!league) return showMessage("Please select a league", "error");
        if (!club) return showMessage("Please select a club", "error");
        if (!name) return showMessage("Please enter a jersey name", "error");
        if (!season) return showMessage("Please enter the season", "error");
        if (!price || Number(price) <= 0) return showMessage("Please enter a valid price", "error");

        // --- 2. BUILD FORM DATA ---
        const formData = new FormData(jerseyForm);

        formData.set("featured", document.getElementById("featured").checked);
        formData.set("inStock", document.getElementById("inStock").checked);

        // Extract jersey ID from current URL (e.g. /admin/edit-jersey/605c72ef...)
        const pathSegments = window.location.pathname.split("/");
        const jerseyId = pathSegments[pathSegments.length - 1]; 

        // --- 3. SUBMIT VIA FETCH ---
        try {
            setLoading(true);

            const response = await fetch(`/admin/update-jerseys/${jerseyId}`, {
                method: "POST",
                body: formData
            });

            const result = await response.json();

            if (response.ok && result.success) {
                showMessage(result.message || "Product updated successfully!", "success");
            } else {
                showMessage(result.message || "Failed to update product.", "error");
            }
        } catch (err) {
            console.error("Submission error:", err);
            showMessage("An error occurred while sending the request.", "error");
        } finally {
            setLoading(false);
        }
    });

    function showMessage(text, type) {
        messageContainer.classList.remove("hidden");
        if (type === "success") {
            messageContainer.className = "p-3 rounded-lg bg-green-100 text-green-700 text-sm font-semibold w-full";
        } else {
            messageContainer.className = "p-3 rounded-lg bg-red-100 text-red-700 text-sm font-semibold w-full";
        }
        messageContainer.textContent = text;
    }

    function setLoading(isLoading) {
        if (isLoading) {
            submitBtn.disabled = true;
            submitBtn.innerText = "Saving...";
            submitBtn.classList.add("opacity-60", "cursor-not-allowed");
        } else {
            submitBtn.disabled = false;
            submitBtn.innerText = "Save Product";
            submitBtn.classList.remove("opacity-60", "cursor-not-allowed");
        }
    }
});