import { render } from "@react-email/components";
import { ResetPassword } from "@repo/mail-templates/auth/reset-password";
import { mailTransporter } from "@/lib/nodemailer";

export class AuthMailService {
  async sendResetPasswordMail({ email, url }: { email: string; url: string }) {
    const html = await render(<ResetPassword email={email} url={url} />);
    mailTransporter.sendMail({
      to: email,
      subject: "Reset Password",
      html,
    });
  }
}

export const authMailService = new AuthMailService();
