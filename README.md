# Email Automation

A Google Apps Script that automatically organizes invoice emails in Gmail and saves their attachments to Google Drive.

The script processes emails in small batches, remembers its progress between runs, and creates matching folders and labels for each sender and month.

## Features

* Searches Gmail for messages from configured senders
* Creates organized Gmail labels
* Saves non-inline attachments to Google Drive
* Groups emails and files by sender, month, and year
* Processes up to 20 threads per execution to reduce timeout risk
* Remembers its position using Script Properties
* Skips files when an attachment with the same filename already exists
* Supports multiple senders and email domains

## Organization

The script creates the following structure.

### Gmail labels

```text
Invoices/
└── Sender Name/
    └── Month Year
```

Example:

```text
Invoices/
└── Electric Company/
    └── August 2026
```

### Google Drive folders

```text
Invoices/
└── Sender Name/
    └── Month Year/
        └── attachment.pdf
```

## Requirements

* A Google account
* Access to Gmail
* Access to Google Drive
* A Google Apps Script project

## Setup

### 1. Create a Google Apps Script project

Go to [Google Apps Script](https://script.google.com/) and create a new project.

### 2. Add the script

Copy the contents of [`AutomationScript.js`](./AutomationScript.js) into the Apps Script editor.

### 3. Configure your senders

Edit the `SENDERS` array near the beginning of the script:

```javascript
const SENDERS = [
  {
    name: 'Electric Company',
    domains: ['billing@example.com']
  },
  {
    name: 'Internet Provider',
    domains: ['invoices@example.net', 'example.net']
  }
];
```

Each sender contains:

| Property  | Description                                             |
| --------- | ------------------------------------------------------- |
| `name`    | The name used for Gmail labels and Google Drive folders |
| `domains` | Email addresses or domains used in the Gmail search     |

You can add as many sender objects as needed.

### 4. Save and authorize the project

Select this function in the Apps Script toolbar:

```javascript
sortInvoicesAndSaveAttachments_FullyAutomated
```

Click **Run** and approve the requested Gmail and Google Drive permissions.

The first run should be started manually because Google must ask you to authorize the script.

### 5. Create an automatic trigger

To continue processing batches automatically:

1. Open the Apps Script project.
2. Select **Triggers** from the left sidebar.
3. Click **Add Trigger**.
4. Choose `sortInvoicesAndSaveAttachments_FullyAutomated`.
5. Select **Time-driven** as the event source.
6. Choose how frequently the script should run.
7. Save the trigger.

A trigger that runs every few minutes is usually sufficient.

## How It Works

Each execution:

1. Loads the saved sender and thread positions.
2. Searches Gmail for messages from the current sender.
3. Processes up to 20 email threads.
4. Creates the appropriate Gmail labels.
5. Creates matching Google Drive folders.
6. Saves non-inline attachments.
7. Stores its progress before stopping.

Later executions continue from the saved position. After every configured sender has been processed, the saved progress is cleared automatically.

## Configuration

The main settings are located at the top of `AutomationScript.js`:

```javascript
const MAIN_LABEL = 'Invoices';
const DRIVE_MAIN_FOLDER = 'Invoices';
const MAX_THREADS_PER_RUN = 20;
```

| Setting               | Purpose                                           |
| --------------------- | ------------------------------------------------- |
| `MAIN_LABEL`          | Root Gmail label                                  |
| `DRIVE_MAIN_FOLDER`   | Root Google Drive folder                          |
| `MAX_THREADS_PER_RUN` | Maximum number of Gmail threads processed per run |

## Important Notes

* The script searches all historical emails matching the configured senders.
* Messages are organized according to their received month and year.
* Inline images, such as email signatures, are excluded.
* Duplicate detection is based on filenames within each monthly folder.
* If two different attachments have the same filename, the second file will be skipped.
* If you change the sender list during an unfinished run, you may need to delete the `SENDER_INDEX` and `THREAD_INDEX` Script Properties before restarting.

## Troubleshooting

### The script stops after 20 threads

This is expected. The script processes a limited batch during each execution and continues during the next trigger run.

### No emails are found

Check that the addresses or domains in `SENDERS` match the sender information shown in Gmail.

You can test the value directly in Gmail:

```text
from:billing@example.com
```

### Attachments are not saved

Confirm that:

* The matching emails contain regular file attachments.
* The files are not inline images.
* Files with the same names do not already exist in the destination folder.
* The script has permission to access Google Drive.

### Processing does not restart from the beginning

The script stores progress in these Script Properties:

```text
SENDER_INDEX
THREAD_INDEX
```

Delete those properties from the Apps Script project settings to restart processing from the beginning.

## Security

The script runs entirely within your Google account using Google Apps Script. Review the code before granting access and only configure senders you trust.

## Contributing

Contributions and suggestions are welcome. Feel free to open an issue or submit a pull request.

## Author

Created by [JohnLRanola](https://github.com/JohnLRanola).
