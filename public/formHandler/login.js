
document.addEventListener("DOMContentLoaded", () => {
    const eyeIcons = document.querySelectorAll(".input-group-text i");
    eyeIcons.forEach(eyeIcon => {
        eyeIcon.addEventListener("click", () => {
            const pInput = eyeIcon.parentElement.nextElementSibling; // Getting the input element
            if (pInput.type === "password") {
                eyeIcon.classList.replace("bi-eye-slash-fill", "bi-eye-fill");
                pInput.type = "text";
            } else {
                eyeIcon.classList.replace("bi-eye-fill", "bi-eye-slash-fill");
                pInput.type = "password";
            }
        });
    });
});


const loginForm = document.getElementById('loginForm');
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = loginForm.email.value;
    const password = loginForm.password.value;

    const emailErr = document.querySelector('.emailErr');
    const pwdErr = document.querySelector('.pwdErr')

    emailErr.innerHTML = '';
    pwdErr.innerHTML = '';
 

    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const pwdPattern =   /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})/; 


    if (!emailPattern.test(email)) {
        emailErr.innerHTML = 'Enter a valid email'   
        throw Error('Terminating')
    }
    if (!pwdPattern.test(password)) {
        pwdErr.innerHTML = 'Enter a valid password'
        throw Error('Terminating')
    }
    let data = { email, password };

    fetch('/auth/login', {
        method: 'POST', // *GET, POST, PUT, DELETE, etc.
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })

        .then(res => res.json())
        .then(data => {   
            if (data.success) {
                $(document).ready(() => {
                    $('.toast-body').html(data.msg);
                    $('.toast').css('background-color', 'green');
                    $('.toast').toast('show');

                    setInterval(() => {
                        window.location.href = data.redirectURL
                    }, 2000);
                });
            }
            // Check server errors
            if (data.error) {
                $(document).ready(() => {
                    $('.toast-body').html(data.error);
                    $('.toast').css('background-color', 'red');
                    $('.toast').toast('show');
                });
            }
        })
        .catch(e => {
            console.log(e)
        })
})