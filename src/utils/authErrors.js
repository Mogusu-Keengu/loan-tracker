// Turns the auth library's error codes into messages people can act on

const PASSWORD_ERRORS = {
  PASSWORD_TOO_SHORT: (e) => `Password must be at least ${e.minimumLength} characters.`,
  PASSWORD_TOO_LONG: (e) => `Password must be at most ${e.maximumLength} characters.`,
  PASSWORD_HAS_SURROUNDING_WHITESPACE: () => "Password can't start or end with a space.",
  PASSWORD_TOO_COMMON: () => "That password is too common. Choose a different one.",
};

export function signUpMessage(e) {
  if (PASSWORD_ERRORS[e.error]) return PASSWORD_ERRORS[e.error](e);
  switch (e.error) {
    case "USERNAME_TAKEN": return "That username is already taken.";
    case "USERNAME_TOO_SHORT": return `Username must be at least ${e.minimumLength} characters.`;
    case "USERNAME_TOO_LONG": return `Username must be at most ${e.maximumLength} characters.`;
    case "USERNAME_HAS_SURROUNDING_WHITESPACE": return "Username can't start or end with a space.";
    case "USERNAME_HAS_INVALID_CHARACTERS": return "Username has characters that aren't allowed. Try letters and numbers only.";
    default: return "Something went wrong. Please try again.";
  }
}

export function signInMessage(e) {
  if (e.error === "RATE_LIMITED") return `Too many attempts. Try again in ${Math.ceil(e.retryAfterMs / 1000)} seconds.`;
  // The same message for a wrong username and a wrong password, so nobody can probe for usernames
  if (e.error === "USER_NOT_FOUND" || e.error === "INVALID_CREDENTIALS") return "Incorrect username or password.";
  if (PASSWORD_ERRORS[e.error]) return PASSWORD_ERRORS[e.error](e);
  return "Something went wrong. Please try again.";
}