/** A link to set a password must be sent. `token` is a secret: never log it. */
export class PasswordLinkRequested {
  constructor(
    readonly email: string,
    readonly token: string,
  ) {}
}
