# Steg 04 — Autentisering

Det mest komplekse eksemplet: en fullstendig autentiseringsflyt med asynkrone operasjoner, feilhåndtering og sesjonshåndtering.

---

## Tilstandsdiagram

```
                         Login(credentials)
[LoggedOut] ───────────────────────────────► [Authenticating]
     ▲                                          │         │
     │                             LoginSuccess │         │ LoginFailure(error)
     │                                          ▼         ▼
     │◄──── Logout ──────────────── [LoggedIn]  [LoginError(error, attempts)]
     │                                  │
     │              SessionTimeout      │
     │◄──────────────────────────────── │ ──► [SessionExpired]
     │                                  │          │
     │                    ResetPassword │          │ Login (på nytt)
     │                                  ▼          ▼
     │◄── ResetComplete ─── [PasswordReset(token)] [Authenticating]
```

---

## Tilstander

| Tilstand | Data | Betydning |
|----------|------|-----------|
| `LoggedOutState` | — | Ikke innlogget |
| `AuthenticatingState` | `Username` | Venter på svar fra server |
| `LoggedInState` | `User`, `ExpiresAt` | Autentisert bruker |
| `LoginErrorState` | `Error`, `Attempts` | Innlogging feilet |
| `SessionExpiredState` | `Username` | Sesjonen er utløpt |
| `PasswordResetState` | `Token`, `Email` | Passordtilbakestilling pågår |

## Hendelser

| Hendelse | Data | Beskrivelse |
|----------|------|-------------|
| `Login` | `Username`, `Password` | Starter innloggingsforsøk |
| `LoginSuccess` | `User` | Server bekrefter |
| `LoginFailure` | `Error` | Server avviser |
| `Logout` | — | Bruker logger ut |
| `SessionTimeout` | — | Sesjonen utløper automatisk |
| `InitiatePasswordReset` | `Email` | Start passordtilbakestilling |
| `PasswordResetComplete` | — | Nytt passord satt |

---

## Hva du lærer her

- **Lastetilstander som egne tilstander**: `AuthenticatingState` er en ekte tilstand, ikke en boolean `isLoading`. Dette forhindrer doble klikk, umulige kombinasjoner som "lasting OG feil samtidig", og gjør UI-logikken triviell.

- **Feilhåndtering med kontekst**: `LoginErrorState` holder antall forsøk. Etter for mange forsøk kan vi gå til en sperret tilstand — strukturelt, ikke med en if-setning.

- **Sesjonshåndtering**: `SessionExpiredState` er en distinkt tilstand, ikke `LoggedInState` med en utløpt tidsstempel. Brukeren ser en annen skjerm og kan logge inn igjen uten å miste kontekst.

- **Asynkrone overganger**: Backend-hendelsene (`LoginSuccess`, `LoginFailure`, `SessionTimeout`) ankommer fra utsiden. Tilstandsmaskinen er synkron — det er leveransen av hendelser som er asynkron.

---

## Umulige tilstander

Uten FSM kan disse bugs oppstå:
```typescript
// isLoading && isError && isLoggedIn — alle sanne samtidig?
// username er satt men vi er ikke innlogget?
// session er utløpt men vi viser innlogget UI?
```

Med FSM er disse kombinasjonene strukturelt umulige. Kompilatoren hjelper deg.

---

## Kjøre eksemplene

### Backend (C#)
```bash
dotnet script backend/AuthFlow.cs
```

### Frontend (React/TypeScript)
```tsx
import AuthFlow from './AuthFlow'

function App() {
  return <AuthFlow />
}
```

Demoen simulerer nettverksforsinkelse og tilfeldige feil for å vise de asynkrone tilstandene.
