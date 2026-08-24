document.addEventListener("DOMContentLoaded", () => {

    const jerseyForm =
        document.getElementById("jerseyForm");

    const submitBtn =
        document.getElementById("jerseySubmitBtn");

    const formMessage =
        document.getElementById("jerseyFormMessage");

    function showMessage(type, message) {

        formMessage.classList.remove("hidden");

        formMessage.textContent = message;

        if (type === "success") {

            formMessage.className =
                "bg-green-100 text-green-700 border border-green-300 px-4 py-3 rounded";

        } else {

            formMessage.className =
                "bg-red-100 text-red-700 border border-red-300 px-4 py-3 rounded";

        }
    }

    jerseyForm.addEventListener(
        "submit",
        async function (e) {

            e.preventDefault();

            const league =
                document.getElementById("league").value;

            const club =
                document.getElementById("club").value;

            const jerseyName =
                document.getElementById("jerseyName").value.trim();

            const season =
                document.getElementById("season").value.trim();

            const jerseyType =
                document.getElementById("jerseyType").value;

            const description =
                document.getElementById("description").value.trim();

            const primaryColor =
                document.getElementById("primaryColor").value;

            const secondaryColor =
                document.getElementById("secondaryColor").value;

            const price =
                document.getElementById("price").value;

            const discountPrice =
                document.getElementById("discountPrice").value;

            const featured =
                document.getElementById("featured").checked;

            const inStock =
                document.getElementById("inStock").checked;

            const images =
                document.getElementById("fileInput").files;

            if (!league)
                return showMessage("error", "Select a league");

            if (!club)
                return showMessage("error", "Select a club");

            if (!jerseyName)
                return showMessage("error", "Jersey name is required");

            if (!jerseyType)
                return showMessage("error", "Select jersey type");

            if (!price)
                return showMessage("error", "Price is required");

            if (images.length === 0)
                return showMessage("error", "Upload at least one image");

            const formData = new FormData();

            formData.append("league", league);
            formData.append("club", club);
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
                {
                    size: "S",
                    quantity: Number(document.getElementById("sizeS").value || 0)
                },
                {
                    size: "M",
                    quantity: Number(document.getElementById("sizeM").value || 0)
                },
                {
                    size: "L",
                    quantity: Number(document.getElementById("sizeL").value || 0)
                },
                {
                    size: "XL",
                    quantity: Number(document.getElementById("sizeXL").value || 0)
                },
                {
                    size: "XXL",
                    quantity: Number(document.getElementById("sizeXXL").value || 0)
                }
            ]));

            for (let image of images) {
                formData.append("images", image);
            }

            try {

                submitBtn.disabled = true;
                submitBtn.textContent = "Saving...";

                const response =
                    await fetch("/admin/jerseys", {
                        method: "POST",
                        body: formData
                    });

                const data =
                    await response.json();

                if (data.success) {

                    showMessage(
                        "success",
                        data.message
                    );
                    setInterval(() => {
                window.location.href = data.redirectURL;
            }, 4000);

                    jerseyForm.reset();

                } else {

                    showMessage(
                        "error",
                        data.message
                    );

                }

            } catch (error) {

                console.error(error);

                showMessage(
                    "error",
                    "Something went wrong"
                );

            } finally {

                submitBtn.disabled = false;
                submitBtn.textContent =
                    "Save Jersey";

            }

        }
    );

});