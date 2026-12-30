# Export and import the configuration

🇩🇪 [Deutsche Version](../de/import-export.md) · [Back to the user guide](README.md)

Your stops and settings exist only in your browser. With export and import you back them up as a file, or transfer them to another device or another browser.

You find both functions under **Settings → Global Settings**.

## Exporting

1. Open **Settings** (gear icon in the top right).
2. On the **Global Settings** tab, click **Export Configuration**.
3. Your browser downloads a file, for example `departure-monitor-config-3stops-en-2026-12-26-18-20-00.json`.

The file contains:

- all stops with display name, city, walking time, position and visibility,
- the global settings: dark mode, refresh interval, maximum number of departures and language.

The file contains no personal data apart from the names of your stops.

## Importing

1. Open **Settings** and the **Global Settings** tab.
2. Under **Import Configuration**, click the button and choose a `.json` file. On a computer you can also drag the file onto the button.
3. The **Import Configuration** dialog takes you through three steps:
   - **Preview:** shows where the file comes from, which stops it contains and whether there are conflicts with your existing stops.
   - **Options:** defines how the import works (see below).
   - **Confirm:** summarises your choices.
4. Move between the steps with **Next** and **Back**, and start the import with **Import**.

After the import, the overview shows the new configuration immediately.

### Options

| Option | Meaning |
|---|---|
| **Merge Strategy: Merge** | Adds new stops and updates existing ones. Your other stops are kept. |
| **Merge Strategy: Replace** | Replaces all existing stops with the ones from the file. |
| **Import global settings** | Also applies language, refresh interval and the other global settings from the file. |
| **Create backup** | Saves the current configuration before the import starts. |

Under **Advanced Options**:

| Option | Meaning |
|---|---|
| **Import only visible stops** | Leaves out stops that are saved as not visible in the file. |
| **Preserve positions** | Keeps the order of your existing stops. |
| **Validate before import** | Checks the file for errors before importing. |

### Restoring a backup

Under **Settings → Global Settings**, check the backup date below **Import Configuration**. Click **Restore backup** and confirm to replace all current stops and settings, including any changes made since the import.

![Backup date and Restore backup in Global Settings](../images/en/restore-backup.png)

The backup stays in this browser after you reload the page. The next import with **Create backup** selected replaces it. Restoring the backup or clearing your browser data removes it. To keep a separate copy, export your configuration as a file.

### Which files are accepted

- only `.json` files that were exported with the Departure Monitor,
- at most 10 MB in size.

If the check finds errors, the **Preview** lists them under **Validation Errors**, and the import cannot be started. **Warnings** do not prevent the import.

## Typical uses

- **Backup:** Export your configuration before you change many stops or clear your browser data.
- **Another device:** Export on your computer, transfer the file to your smartphone and import it there.
- **Same display for several people:** One person sets up the stops and passes the file on. The others import it with **Replace**.

## When something does not work

| What happens | What you can do |
|---|---|
| The download does not start. | Check whether your browser blocks downloads or pop-ups for the page. |
| The file is rejected on import. | Check that it is the exported `.json` file, that it was downloaded completely and that it is smaller than 10 MB. |
| Drag and drop does not work. | On smartphones and tablets, choose the file through the button. |
| Stops are missing after the import. | Check whether **Import only visible stops** was active, and whether the stops are saved as not visible in **Stop Management**. |

Only import files from sources you trust.
