/* Where groups are. Edit these two lists and save; the map updates on the next deploy.
   - existing: municipalities where a group already meets
   - forming:  municipalities where a group is starting
   Every other municipality shows the faint "something new could start here" marker.
   Use the exact municipality names from README.md (e.g. "Novo mesto", "Šentjur", "Hoče - Slivnica").
   Never put names of people, contact details or meeting addresses here: this file is public. */
window.KZ_GROUPS = {
  existing: ["Ljubljana", "Celje", "Maribor", "Kranj"],
  forming: ["Vojnik", "Luče", "Medvode", "Radovljica", "Slovenj Gradec"]  // Vojnik = Frankolovo
};
