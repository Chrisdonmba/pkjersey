document.addEventListener("DOMContentLoaded", () => {
    const categorySelect = document.getElementById("category");
    const clubFieldsContainer = document.getElementById("clubFieldsContainer");
    const countryFieldContainer = document.getElementById("countryFieldContainer");

    const leagueSelect = document.getElementById("league");
    const clubSelect = document.getElementById("club");
    const allClubOptions = Array.from(clubSelect.options);

    // Toggle fields based on category selection
    categorySelect.addEventListener("change", function() {
        const val = this.value;
        if (val === "Club") {
            clubFieldsContainer.classList.remove("hidden");
            countryFieldContainer.classList.add("hidden");
        } else if (val === "Country") {
            clubFieldsContainer.classList.add("hidden");
            countryFieldContainer.classList.remove("hidden");
        } else {
            clubFieldsContainer.classList.add("hidden");
            countryFieldContainer.classList.add("hidden");
        }
    });

    // League filtering for clubs
    leagueSelect.addEventListener("change", function() {
        const leagueId = this.value;
        clubSelect.innerHTML = '<option value="">Select Club</option>';
        allClubOptions.forEach(option => {
            if (!option.value || option.dataset.league === leagueId) {
                clubSelect.appendChild(option.cloneNode(true));
            }
        });
    });

    const jerseyForm = document.getElementById("jerseyForm");
    const submitBtn = document.getElementById("jerseySubmitBtn");
    const formMessage = document.getElementById("jerseyFormMessage");

    function showMessage(type, message) {
        formMessage.classList.remove("hidden");
        formMessage.textContent = message;
        if (type === "success") {
            formMessage.className = "bg-green-100 text-green-700 border border-green-300 px-4 py-3 rounded";
        } else {
            formMessage.className = "bg-red-100 text-red-700 border border-red-300 px-4 py-3 rounded";
        }
    }

    jerseyForm.addEventListener("submit", async function(e) {
        e.preventDefault();

        const category = categorySelect.value;
        const league = document.getElementById("league").value;
        const club = document.getElementById("club").value;
        const country = document.getElementById("country").value.trim();
        const jerseyName = document.getElementById("jerseyName").value.trim();
        const season = document.getElementById("season").value.trim();
        const jerseyType = document.getElementById("jerseyType").value;
        const description = document.getElementById("description").value.trim();
        const primaryColor = document.getElementById("primaryColor").value;
        const secondaryColor = document.getElementById("secondaryColor").value;
        const price = document.getElementById("price").value;
        const discountPrice = document.getElementById("discountPrice").value;
        const featured = document.getElementById("featured").checked;
        const inStock = document.getElementById("inStock").checked;
        const images = document.getElementById("fileInput").files;

        // Conditional Validation
        if (category === "Club") {
            if (!league) return showMessage("error", "Select a league");
            if (!club) return showMessage("error", "Select a club");
        } else if (category === "Country") {
            if (!country) return showMessage("error", "Country name is required");
        }

        if (!jerseyName) return showMessage("error", "Jersey name is required");
        if (!jerseyType) return showMessage("error", "Select jersey type");
        if (!price) return showMessage("error", "Price is required");
        if (images.length === 0) return showMessage("error", "Upload at least one image");

        const formData = new FormData();
        formData.append("category", category);
        if (category === "Club") {
            formData.append("league", league);
            formData.append("club", club);
        } else if (category === "Country") {
            formData.append("country", country);
        }
        
        formData.append("name", jerseyName);
        formData.append("season", season);
        formData.append("jerseyType", jerseyType);
        formData.append("description", description);
        formData.append("primaryColor", primaryColor);
        formData.append("secondaryColor", secondaryColor);
        formData.append("price", price);
        formData.append("discountPrice", discountPrice);
        formData.append("featured", featured);
        formData.append("inStock", inStock);

        formData.append("sizes", JSON.stringify([
            { size: "S", quantity: Number(document.getElementById("sizeS").value || 0) },
            { size: "M", quantity: Number(document.getElementById("sizeM").value || 0) },
            { size: "L", quantity: Number(document.getElementById("sizeL").value || 0) },
            { size: "XL", quantity: Number(document.getElementById("sizeXL").value || 0) },
            { size: "XXL", quantity: Number(document.getElementById("sizeXXL").value || 0) }
        ]));

        for (let image of images) {
            formData.append("images", image);
        }

        try {
            submitBtn.disabled = true;
            submitBtn.textContent = "Saving...";

            const response = await fetch("/admin/jerseys", {
                method: "POST",
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                showMessage("success", data.message);
                setTimeout(() => {
                    window.location.href = data.redirectURL;
                }, 2000);
                jerseyForm.reset();
            } else {
                showMessage("error", data.message);
            }
        } catch (error) {
            console.error(error);
            showMessage("error", "Something went wrong");
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = "Save Product";
        }
    });
});