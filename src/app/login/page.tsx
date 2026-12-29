import { signIn } from "./actions";

export default async function Login(props: PageProps<"/login">) {
  const { error } = await props.searchParams;
  return (
    <main>
      <h1>Sign in</h1>
      {error && <p role="alert">Invalid email or password.</p>}
      <form action={signIn}>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <button type="submit">Sign in</button>
      </form>
    </main>
  );
}
