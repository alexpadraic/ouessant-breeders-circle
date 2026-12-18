# Ouessant Breeders' Circle

A members' site for a new breed society for Ouessant sheep. It has:

- a flock board for stock for sale, rams on loan, breeding groups and wanted notices
- a breeder directory
- a registry with pedigrees and upbreeding percentages
- events and news, and a care guide
- a Keeper's Desk where one person runs it all

"Ouessant Breeders' Circle" is a working name.

## This is a demo

The site here runs on sample farms and sheep. Anything you change stays in your own browser, and nobody else sees it.

- **See it as Visitor, Member or Keeper.** Use the bar at the top of the page to switch.
- **Start over** puts the sample data back.
- **Link straight to a view** by adding `?as=member` or `?as=keeper` to the address. That's handy when you send it to someone.

## Files

- `index.html`: the whole site.
- `demo.js`: the sample data, plus a stand-in for the shared database. It only runs outside Claude.
- `social.png`: the preview image shown when the link is shared.

## Putting it online

GitHub only hosts sites from private repositories on its paid plans. On a free account, first make this repository public: **Settings → General → Danger Zone → Change visibility**.

1. On GitHub, open the repository's **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Pick the `main` branch and the `/ (root)` folder, then press **Save**.

The site appears at `https://<owner>.github.io/<repository>/` a minute or two later.

## The working version

The same page also runs as a Claude artifact with a real shared database. There, members sign in with Claude accounts and the keeper approves registrations. A public working site would instead need its own hosted sign-in and database.
