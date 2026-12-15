const nodemailer = require("nodemailer");

const sendEmail = async (options) => {
  const transporter = nodemailer.createTransport({
    //تجهيز اعدادات الاتصال
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });

  /* 
الفكره اني عشان ابعت الايميل في وسيط بيني وبين اللي هبعتله 
الوسيط دا هو سيرفر انا بتصل بيها من خلال
 برامجه بجيب منها البيانات عشان كل مره اقدر ابعت 
 وبيانات العميل انا كدا كدا ببصيها من خلاللااوبشنز

*/

  await transporter.sendMail({
    //sendMail داله جاهزه
    // الارسال الفعلي والاتصال
    from: `E-shop App <${process.env.EMAIL_USER}>`,
    to: options.email,
    subject: options.subject,
    text: options.message,
  });
};
module.exports = sendEmail;
