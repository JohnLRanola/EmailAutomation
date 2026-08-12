function sortInvoicesAndSaveAttachments_FullyAutomated() {
  const SENDERS = [
    { name: '[ENTER NAME HERE]', domains: ['[ENETER EMAIL HERE]'] },
  ];

  const MAIN_LABEL = 'Invoices';
  const DRIVE_MAIN_FOLDER = 'Invoices';
  const MAX_THREADS_PER_RUN = 20; // Safe batch size

  const props = PropertiesService.getScriptProperties();
  let senderIndex = Number(props.getProperty('SENDER_INDEX') || '0');
  let threadIndex = Number(props.getProperty('THREAD_INDEX') || '0');

  // Ensure main Gmail label
  let mainLabel = GmailApp.getUserLabelByName(MAIN_LABEL);
  if (!mainLabel) mainLabel = GmailApp.createLabel(MAIN_LABEL);

  // Ensure main Drive folder
  const driveRoot = getOrCreateFolder_(DRIVE_MAIN_FOLDER);

  // Process senders one by one
  while (senderIndex < SENDERS.length) {
    const sender = SENDERS[senderIndex];
    const fromQuery = sender.domains.map(d => `from:(${d})`).join(' OR ');
    const searchQuery = `(${fromQuery})`; // No time limit = all emails
    const threads = GmailApp.search(searchQuery);

    // Process threads in batches
    for (let i = threadIndex; i < threads.length && i < threadIndex + MAX_THREADS_PER_RUN; i++) {
      const thread = threads[i];
      const messages = thread.getMessages();

      messages.forEach(msg => {
        const received = msg.getDate();
        const monthYear = received.toLocaleString('default', { month: 'long', year: 'numeric' });

        // Gmail labels
        const baseLabelName = `${MAIN_LABEL}/${sender.name}`;
        const monthLabelName = `${baseLabelName}/${monthYear}`;
        if (!GmailApp.getUserLabelByName(baseLabelName)) GmailApp.createLabel(baseLabelName);
        if (!GmailApp.getUserLabelByName(monthLabelName)) GmailApp.createLabel(monthLabelName);
        const monthLabel = GmailApp.getUserLabelByName(monthLabelName);
        thread.addLabel(monthLabel);

        // Drive folders
        const driveSender = getOrCreateSubfolder_(driveRoot, sender.name);
        const driveMonth = getOrCreateSubfolder_(driveSender, monthYear);

        // Save attachments
        msg.getAttachments({ includeInlineImages: false }).forEach(att => {
          const existing = driveMonth.getFilesByName(att.getName());
          if (!existing.hasNext()) driveMonth.createFile(att);
        });
      });
    }

    // Update indices
    threadIndex += MAX_THREADS_PER_RUN;
    if (threadIndex >= threads.length) {
      senderIndex++;
      threadIndex = 0;
    }

    // Save progress and stop to avoid timeout
    props.setProperty('SENDER_INDEX', senderIndex.toString());
    props.setProperty('THREAD_INDEX', threadIndex.toString());
    return; // Stop execution for this batch
  }

  // Reset indices when done
  props.deleteProperty('SENDER_INDEX');
  props.deleteProperty('THREAD_INDEX');
  Logger.log('✅ All senders processed. Fully automated.');
}

// --- Helper functions ---
function getOrCreateFolder_(folderName) {
  const folders = DriveApp.getFoldersByName(folderName);
  return folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
}

function getOrCreateSubfolder_(parentFolder, subfolderName) {
  const folders = parentFolder.getFoldersByName(subfolderName);
  return folders.hasNext() ? folders.next() : parentFolder.createFolder(subfolderName);
}
