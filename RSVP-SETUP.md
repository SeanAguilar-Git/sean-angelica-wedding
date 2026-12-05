# RSVP setup (one time, about 10 minutes)

The RSVP needs a small database so answers are shared between your guests and your Couple page.
It uses Vercel's free Upstash Redis. Nothing to install.

1. Upload this whole folder to GitHub (keep the `api`, `lib` and `assets` folders). Vercel redeploys automatically.
2. In Vercel, open your project, then **Storage** (or **Marketplace**), choose **Upstash for Redis** (free plan) and **Connect** it to this project, with the prefix `KV`.
3. In Vercel, open **Settings, then Environment Variables**, and add `ADMIN_PASSWORD` with a strong password only you and Angelica know.
4. In Vercel, open **Deployments** and **Redeploy** the latest one so the keys and password take effect.
5. Open `https://YOUR-SITE.vercel.app/couple.html`, sign in, and paste your guest list.
6. Press **Copy link** next to each guest and send it to them. Each link is personal.

## Guest list format

One guest or family per line: `Name, Number of Guests, Country, Online`

    Kuya Renzo, 2                          (in person)
    Tita Baby, 2, Toronto, Canada, Online  (online guest)
    Lola Maria, 1, Canada, Online

- **Online guests** see the invitation with the online message, the button **RSVP to Join Online**, and every time converted to the time zone of their country or city (for example 2:00 PM Philippine Time becomes 1:00 AM EST in Toronto).
- **Country only** uses the country's main time zone (Canada = Toronto, USA = New York, Australia = Sydney). Add a city for other zones, for example `Vancouver, Canada` or `Los Angeles, USA`.
- The Couple page shows each online guest's detected time zone. If it can't find one, it warns you. Remove that guest and add them again with a city.
- Online guests answer a short virtual RSVP (Yes or No and an optional message). Their answers appear under **Virtual Guests** and **Declined Virtual Invitations**, and in the totals.

Keep `couple.html` private. The RSVP only works on the deployed Vercel site, not when you open `index.html` from your computer.
