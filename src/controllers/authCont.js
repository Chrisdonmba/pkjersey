const User = require('../models/user');
const jwt = require('jsonwebtoken');

module.exports = {

    get_login: async (req, res) => {
        res.render('./login');
    },


    signup: async (req, res) => {

          const { lName, email, password } = req.body;
        //   console.log(req.body);
          

          //    ==========Data cleaning======    
          const NameReg = /^[a-zA-Z\s]+$/;
          const email_Reg = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
          const phoneNoReg = /^[0-9]+$/;
          const pwdReg = /^[a-zA-Z0-9!@#$%^&*(),.?":{}|<>~`_+=-]*$/;


          try {
            //    if (!NameReg.test(fName)) {
            //         throw new Error('Enter a Vaild Name');
            //    }
               if (!NameReg.test(lName)) {
                    throw new Error('Enter a Vaild Name');
               }
               if (!email_Reg.test(email)) {
                    throw new Error('Enter a valid Email');
               }
            //    if (!phoneNoReg.test(phone)) {
            //         throw new Error('Enter a valid Phone number');
            //    }
            //    if (!NameReg.test(gender)) {
            //         throw new Error('Please select your gender');
            //    }
               if (!pwdReg.test(password)) {
                    throw new Error('Please select your password');
               }



               //  ========== Insert the user to the bd======
               const user = await User.create({ lName, email, roll: 'admin', password });
               console.log(user);
               return res.status(200).json({
                    success: true,
                    msg: 'Registration Completed',
                    redirectURL: '/auth/login'
               });
          } catch (error) {
               return res.status(501).json({ error: error.message });
          }
     },

     login: async (req, res) => {
          const { email, password } = req.body;
          try {
              const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
              const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#\$%\^&\*])(?=.{8,})/;
      
              if (!emailPattern.test(email)) {
                  throw Error('Enter a valid Email');
              }
              if (!passwordPattern.test(password)) {
                  throw Error('Password should carry at least one lowercase, uppercase, special character, and number');
              }
      
              const _user = await User.login(email, password);  
      
              const userRole = _user.role;
      
              const token = jwt.sign({ id: _user._id }, process.env.JWT_SECRET); 
          
              res.cookie('jwt', token, { maxAge: 4000 * 60 * 60 });
       
              let redirectURL;
              
              if (userRole === 'admin') {
                  redirectURL = '/admin/home';
              } else {
                  redirectURL = '/user/home'; 
              }
      
              return res.status(200).json({
                  success: true,
                  msg: 'Login Successfully',
                  redirectURL: redirectURL,
              });
      
          }   catch (error) {
              console.log(error);
              res.status(500).json({ error: error.message });
          }
     },

    
}