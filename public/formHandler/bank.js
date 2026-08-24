
document.addEventListener("DOMContentLoaded", () => {

    const bankForm = document.getElementById("bankForm");
    const submitBtn = document.getElementById("submitBtn");
    const formMessage = document.getElementById("formMessage");

    function showMessage(type, message) {

        formMessage.classList.remove("hidden");

        formMessage.textContent = message;

        if (type === "success") {

            formMessage.className =
                "bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded";

        } else {

            formMessage.className =
                "bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded";

        }
    }


    bankForm.addEventListener("submit", async function (e) {

        e.preventDefault();

        formMessage.classList.add("hidden");


        // Get form values
        const accountName =
            document.getElementById("accountName").value.trim();

        const bankName =
            document.getElementById("bankName").value.trim();

        const accountNumber =
            document.getElementById("accountNumber").value.trim();

        const instructions =
            document.getElementById("instructions").value.trim();


        // Validation
        if (!accountName) {

            showMessage(
                "error",
                "Account name is required."
            );

            return;
        }


        if (!bankName) {

            showMessage(
                "error",
                "Bank name is required."
            );

            return;
        }


        if (!accountNumber) {

            showMessage(
                "error",
                "Account number is required."
            );

            return;
        }


        if (!/^[0-9]{10}$/.test(accountNumber)) {

            showMessage(
                "error",
                "Account number must be exactly 10 digits."
            );

            return;
        }


        // Disable button
        submitBtn.disabled = true;

        submitBtn.innerHTML = `
            <span class="inline-flex items-center gap-2">
                <span class="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
                Saving...
            </span>
        `;


        try {

            const response = await fetch(
                "/admin/payment-methods",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        accountName,
                        bankName,
                        accountNumber,
                        instructions

                    })
                }
            );


            const data = await response.json();


            if (data.success) {

                showMessage(
                    "success",
                    data.message || "Payment method added successfully."
                );


                /*
                |----------------------------------------------------------
                | Redirect after successful save
                |----------------------------------------------------------
                */

                setTimeout(() => {

                    window.location.href =
                        data.redirectURL || "/admin/home";

                }, 2000);


                // Keep button disabled while redirecting

                return;

            }


            // Backend returned an error

            showMessage(
                "error",
                data.message || "Unable to save payment method."
            );


            submitBtn.disabled = false;

            submitBtn.innerHTML = "Save";


        } catch (error) {

            console.error("Payment method error:", error);

            showMessage(
                "error",
                "Something went wrong. Please try again."
            );


            submitBtn.disabled = false;

            submitBtn.innerHTML = "Save";

        }

    });

});
