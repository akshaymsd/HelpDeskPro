const db = require("./config/db");
const bcrypt = require("bcryptjs");

const email = "gopal@gmail.com";
const newPassword = "gopalk";

async function resetPassword() {
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    db.query(
        "UPDATE users SET password = ? WHERE email = ?",
        [hashedPassword, email],
        (err, result) => {
            if (err) {
                console.log(err);
            } else if (result.affectedRows === 0) {
                console.log("User not found");
            } else {
                console.log("Password reset successfully");
            }

            db.end();
        }
    );
}

resetPassword();