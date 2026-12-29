import { SubmitButton } from "../submit-button";
import { signIn } from "./actions";

const messages: Record<string, string> = {
  credentials: "Invalid email or password.",
  unavailable: "Could not sign in right now. Check your connection and try again.",
};

export default async function Login(props: PageProps<"/login">) {
  const { error } = await props.searchParams;
  return (
    <main>
      <h1>Sign in</h1>
      {typeof error === "string" && <p role="alert">{messages[error] ?? messages.unavailable}</p>}
      <form action={signIn}>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <SubmitButton pendingText="Signing in…">Sign in</SubmitButton>
      </form>
    </main>
  );
}
