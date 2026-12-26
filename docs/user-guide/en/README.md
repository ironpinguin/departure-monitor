# User Guide

🇩🇪 [Deutsche Version](../de/README.md)

The Departure Monitor shows the next departures at stops in Munich and Würzburg. You choose your stops, and the app keeps the departures up to date by itself.

![Overview with three stops](../images/en/dashboard.png)

## Contents

- [Getting started](#getting-started)
- [Reading the overview](#reading-the-overview)
- [Managing stops](#managing-stops)
- [Munich and Würzburg](#munich-and-würzburg)
- [Global settings](#global-settings)
- [Switching the language](#switching-the-language)
- [Dark mode](#dark-mode)
- [Auto-refresh](#auto-refresh)
- [On a smartphone](#on-a-smartphone)
- [Accessibility and keyboard](#accessibility-and-keyboard)
- [Backing up and transferring the configuration](#backing-up-and-transferring-the-configuration)
- [When something does not work](#when-something-does-not-work)

## Getting started

When you open the app for the first time, the overview is empty.

1. Click **Add Stops**, or the gear icon (**Settings**) in the top right.
2. Switch to the **Stop Management** tab.
3. Click **Add Stop**, choose a city and a stop, and click **Save**.

The stop then appears as a tile in the overview. The individual fields are described under [Adding a stop](#adding-a-stop).

A short version of this guide is available in the app: the question mark (**Help**) in the top right opens it.

Your stops and settings are saved in your browser. On another device or in another browser you start from scratch, or you [transfer your configuration](#backing-up-and-transferring-the-configuration).

## Reading the overview

Each stop has its own tile. It shows:

- the **display name** and the city,
- the **walking time** you set for this stop,
- a table with **Line**, **Destination** and **Live Departure**.

About the departure time:

- A value like `(+4m)` below the time means the trip is four minutes late. The time above it is the expected departure.
- If there is nothing below the time, the trip is on time, or there is no real-time data for it.
- Departures you can no longer reach with your walking time are hidden. With a walking time of 5 minutes you only see departures that leave in more than 5 minutes.

Long destinations are shortened. Move the mouse over one, or press Enter on the focused destination, to see the full text.

Each tile has two buttons in the top right:

- **Configure** (gear) opens the settings of this stop.
- **Refresh** (arrow) reloads the departures of this stop immediately.

## Managing stops

Open **Settings** (gear icon in the top right) and switch to the **Stop Management** tab. It lists all stops with city, walking time, position and visibility.

![Stop management](../images/en/settings-stops.png)

### Adding a stop

1. Click **Add Stop**.
2. Choose the **City**: Munich or Würzburg.
3. Type at least two characters into **Search stop** and pick a result. While the field is empty, the app suggests a few **saved stops**.

   ![Searching for a stop](../images/en/add-stop-search.png)

4. Check under **Lines at this stop** that you picked the right stop.
5. Adjust the other fields if needed and click **Save**.

![The "Add Stop" dialog with a selected stop](../images/en/add-stop.png)

| Field | Meaning |
|---|---|
| **Display name** | Title of the tile. Prefilled with the name of the stop; you can change it freely. |
| **Walking Time (minutes)** | How long you need to get to the stop. Departures you can no longer reach are hidden. |
| **Position** | Order in the overview. The tile with the smallest number comes first. |
| **Visible** | Without the check mark, the stop stays saved but is not shown. |

### Editing or removing a stop

- The **pencil** below a stop opens the same dialog for editing.
- The **bin** removes the stop immediately, without asking for confirmation.

You can also change single values such as walking time or visibility directly through the gear on the tile.

## Munich and Würzburg

| | Munich | Würzburg |
|---|---|---|
| Data source | MVV (Munich transport association) | [Transitous](https://transitous.org), based on the open DELFI timetable data |
| Real-time | as far as MVV provides it | for part of the lines only |
| Line colours | official colours of the lines | uniform blue |

Notes on Würzburg:

- For lines without real-time data, the app shows the scheduled departure. A delay is then not visible.
- Cancelled trips are not shown.
- At larger hubs, the line preview in the "Add Stop" dialog can also contain lines of neighbouring stops.
- At the bottom of the page, the **Data sources** link leads to Transitous.

## Global settings

Open **Settings**. The **Global Settings** tab applies to all stops.

![Global settings](../images/en/settings-global.png)

| Setting | Meaning |
|---|---|
| **Dark Mode** | Switches between light and dark appearance. |
| **Refresh Interval (seconds)** | How often the departures are reloaded. At least 60 seconds. |
| **Maximum Departures Shown** | The largest number of departures each tile shows, from 1 to 20. |
| **Export Configuration** / **Import Configuration** | See [Backing up and transferring the configuration](#backing-up-and-transferring-the-configuration). |

Changes apply immediately. Close the dialog with **Close** or the Escape key.

## Switching the language

Choose **German** or **English** in the selection field in the top left. The app remembers your choice.

## Dark mode

Switch dark mode with the toggle in the top left, next to the language selection, or in the **Global Settings**.

![Overview in dark mode](../images/en/dark-mode.png)

## Auto-refresh

The app reloads all departures at the interval you set. The current state is shown in the top left: **Auto-refresh enabled** or **Auto-refresh disabled**.

- The **Pause auto-refresh** button (pause icon) stops the reloading. **Resume auto-refresh** (play icon) continues it.
- On the keyboard, the **space bar** toggles it, as long as no input field or button has the focus.
- You can reload a single stop at any time with **Refresh** on its tile.

## On a smartphone

On narrow screens, the app shows each departure as a card instead of a table row. It works the same way; you reach the settings through the gear icon or the **Menu**.

<img src="../images/en/mobile.png" alt="Overview on a narrow screen" width="320">

## Accessibility and keyboard

The app can be used entirely with the keyboard and with screen readers.

| Key | Effect |
|---|---|
| Tab / Shift+Tab | to the next or previous control |
| Arrow keys | from cell to cell in the departure table |
| Home / End | to the first or last column of the row in the departure table |
| Space bar | pause or resume auto-refresh |
| Escape | close the settings |

- The **Skip to main content** link appears on the first press of Tab and skips the header.
- Screen readers read the line, transport type, direction, departure time and delay of each departure, and announce when data has been updated.
- The line colours are checked for sufficient contrast.

Detailed notes for screen readers and keyboard use are in the [Accessibility User Guide](../../accessibility/user-guide.md).

## Backing up and transferring the configuration

Under **Settings → Global Settings** you can export all stops and settings as a file and import them again on another device or in another browser. The steps are described in [Export and import the configuration](import-export.md).

## When something does not work

| What you see | What it means | What you can do |
|---|---|---|
| **No departures available** | There is currently no departure you can reach with your walking time, for example at night. | Check the walking time or try again later. |
| **Departure data for this city is currently unavailable: the data provider is blocking requests.** | The data provider is refusing requests at the moment. | Try again later. The app asks again at the next refresh. |
| **This stop was not found at the data provider. Please select it again in the settings.** | The data provider no longer knows the saved stop. | Edit the stop in **Stop Management** and pick it again through the search. |
| **Failed to fetch departures for …** | The request failed, for example without an internet connection. | Check your connection and click **Refresh** on the tile. |
| **No stops found** in the search | No stop of the selected city matches your input. | Check the spelling and the selected **City**; a part of the name is enough. |
| A stop is missing from the overview | It is saved as not visible. | Edit it in **Stop Management** and tick **Visible**. |

You can report errors in the app through the **Contact** link at the bottom of the page.
