document.addEventListener("DOMContentLoaded", () => {

    // console.log("Club script loaded");

    const clubLogo = document.getElementById("clubLogo");
    const fileNames = document.getElementById("fileNames");

    const clubForm = document.getElementById("clubForm");
    const submitBtn = document.getElementById("submitBtn");
    const clubFormMessage = document.getElementById("clubFormMessage");

    // Show selected file name
    if (clubLogo) {
        clubLogo.addEventListener("change", function () {

            if (this.files.length > 0) {

                fileNames.textContent =
                    this.files[0].name;

                fileNames.classList.remove("hidden");
            }

        });
    }

    function showMessage(type, message) {

        clubFormMessage.classList.remove("hidden");

        clubFormMessage.textContent = message;

        if (type === "success") {

            clubFormMessage.className =
                "bg-green-100 text-green-700 border border-green-300 px-4 py-3 rounded";

        }

        if (type === "error") {

            clubFormMessage.className =
                "bg-red-100 text-red-700 border border-red-300 px-4 py-3 rounded";

        }

    }

    if (!clubForm) {
        console.error("clubForm not found");
        return;
    }

    clubForm.addEventListener(
        "submit",
        async function (e) {

            e.preventDefault();

            clubFormMessage.classList.add("hidden");

            const clubName =
                document.getElementById("clubName")
                .value.trim();

            const league =
                document.getElementById("league")
                .value;

            // const stadium =
            //     document.getElementById("stadium")
            //     .value.trim();

            const logo =
                document.getElementById("clubLogo")
                .files[0];

            // Validation
            if (!clubName) {

                showMessage(
                    "error",
                    "Club name is required"
                );

                return;
            }

            if (!league) {

                showMessage(
                    "error",
                    "Please select a league"
                );

                return;
            }

            // if (!stadium) {

            //     showMessage(
            //         "error",
            //         "Home stadium is required"
            //     );

            //     return;
            // }

            if (!logo) {

                showMessage(
                    "error",
                    "Please upload club logo"
                );

                return;
            }

            const allowedTypes = [
                "image/jpeg",
                "image/jpg",
                "image/png",
                "image/svg+xml"
            ];

            if (!allowedTypes.includes(logo.type)) {

                showMessage(
                    "error",
                    "Only JPG, PNG and SVG files are allowed"
                );

                return;
            }

            if (logo.size > 5 * 1024 * 1024) {

                showMessage(
                    "error",
                    "Logo must not exceed 5MB"
                );

                return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = "Saving...";

            try {

                const formData = new FormData();

                formData.append(
                    "name",
                    clubName
                );

                formData.append(
                    "league",
                    league
                );

                // formData.append(
                //     "stadium",
                //     stadium
                // );

                formData.append(
                    "logo",
                    logo
                );

                const response =
                    await fetch(
                        "/admin/club",
                        {
                            method: "POST",
                            body: formData
                        }
                    );

                const data =
                    await response.json();

                if (data.success) {

                    showMessage(
                        "success",
                        data.message ||
                        "Club created successfully"
                    );
                    setInterval(() => {
                window.location.href = data.redirectURL;
            }, 4000);

                    clubForm.reset();

                    fileNames.classList.add(
                        "hidden"
                    );

                } else {

                    showMessage(
                        "error",
                        data.message ||
                        "Failed to create club"
                    );

                }

            } catch (error) {

                console.error(error);

                showMessage(
                    "error",
                    "Something went wrong. Please try again."
                );

            } finally {

                submitBtn.disabled = false;

                submitBtn.textContent =
                    "Save Club";        

            }

        }
    );

});