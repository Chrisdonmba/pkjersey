const errorBox =
document.getElementById("formError");

function showError(message) {
    errorBox.textContent = message;
    errorBox.classList.remove("hidden");
}

function clearError() {
    errorBox.textContent = "";
    errorBox.classList.add("hidden");
}


const leagueForm = document.getElementById("leagueForm");
const submitBtn = document.getElementById("submitBtn");
const formMessage = document.getElementById("formMessage");

function showMessage(type, message) {
    formMessage.classList.remove("hidden");

    formMessage.textContent = message;

    if (type === "success") {
        formMessage.className =
            "px-4 py-3 rounded text-sm bg-green-100 text-green-700 border border-green-300";
    }

    if (type === "error") {
        formMessage.className =
            "px-4 py-3 rounded text-sm bg-red-100 text-red-700 border border-red-300";
    }
}

function setLoading(isLoading) {
    if (isLoading) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = "Saving... ⏳";
        submitBtn.classList.add("opacity-70", "cursor-not-allowed");
    } else {
        submitBtn.disabled = false;
        submitBtn.innerHTML = "Save League";
        submitBtn.classList.remove("opacity-70", "cursor-not-allowed");
    }
}

leagueForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    formMessage.classList.add("hidden");

    const name = document.getElementById("leagueName").value.trim();
    // const country = document.getElementById("country").value;
    const logo = document.getElementById("leagueLogo").files[0];

    if (!name) return showMessage("error", "League name is required");
    // if (!country) return showMessage("error", "Please select a country");
    if (!logo) return showMessage("error", "Please upload a logo");

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/svg+xml"];

    if (!allowedTypes.includes(logo.type)) {
        return showMessage("error", "Only JPG, PNG and SVG are allowed");
    }

    if (logo.size > 5 * 1024 * 1024) {
        return showMessage("error", "Image must be less than 5MB");
    }

    try {
        setLoading(true);

        const formData = new FormData();
        formData.append("name", name);
        // formData.append("country", country);
        formData.append("logo", logo);

        const response = await fetch("/admin/leagues/", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
            return showMessage("error", data.message || "Failed to create league");
        }

        showMessage("success", "League created successfully 🎉");
        setInterval(() => {
                window.location.href = data.redirectURL;
            }, 4000);

        leagueForm.reset();
        document.getElementById("fileName").classList.add("hidden");

    } catch (error) {
        console.error(error);
        showMessage("error", "Server error. Please try again.");
    } finally {
        setLoading(false);
    }
});