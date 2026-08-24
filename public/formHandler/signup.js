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

const register = document.getElementById('register');
register.addEventListener('submit', (e) => {
    e.preventDefault();

    // get form inputs
    // const fName = register.fName.value;
    const lName = register.lName.value;
    const email = register.email.value;
    // const phone = register.phone.value;
    // const gender = register.gender.value;
    // const roll = register.roll;
    const password = register.password.value;

    // const fNameErr = document.querySelector('.fNameErr');
    const lNameErr = document.querySelector('.lNameErr');
    const emailErr = document.querySelector('.emailErr');
    // const phoneErr = document.querySelector('.phoneErr');
    // const genderErr = document.querySelector('.genderErr');
    const passwordErr = document.querySelector('.passwordErr');
    
    // fNameErr.innerHTML = '';
    lNameErr.innerHTML = '';
    emailErr.innerHTML = ''; 
    // phoneErr.innerHTML = ''; 
    // genderErr.innerHTML = ''; 
    passwordErr.innerHTML = '';

    const namePattern = /^[a-zA-Z\s]+$/;
    const emailPattern = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    // const phonePattern = /^[0-9]+$/;
    const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})/;

    // if (!namePattern.test(fName)) {
    //     fNameErr.innerHTML = 'Invalid Name Format';
    //     throw Error('Terminating')
    // }
    if (!namePattern.test(lName)) {
        lNameErr.innerHTML = 'Invalid Name Format';
        throw Error('Terminating')
    }
    if (!emailPattern.test(email)) {
        emailErr.innerHTML = 'Enter a valid email';
        throw Error('Terminating')
    }
    // if (!phonePattern.test(phone)) {
    //     phoneErr.innerHTML = 'Enter a valid phone number';
    //     throw Error('Terminating')
    // }
    // if (!namePattern.test(gender)) {
    //     genderErr.innerHTML = 'Select Gender';
    //     throw Error('Terminating')  
    // }
    if (!passwordPattern.test(password)) {
        passwordErr.innerHTML = 'Enter a valid password';
        throw Error('Terminating')
    }
    

    const formData = { lName, email, roll:'user', password }; 
   

    fetch('/auth/register', {
        method: 'POST', // *GET, POST, PUT, DELETE, etc.
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            $(document).ready(() => {
                $('.toast-body').html(data.msg);
                $('.toast').css('background-color', 'green');
                $('.toast').toast('show');
            });

            setInterval(() => {
                window.location.href = data.redirectURL;
            }, 4000);
        }
        if (data.error) {
            // Invoke the toast component  
            $(document).ready(() => {
                $('.toast-body').html(data.error);
                $('.toast').css('background-color', 'red');
                $('.toast').css('color', 'red');
                $('.toast').toast('show');
            })
        }
    })
    .catch(e => {
        console.log(e);
    })  
})       