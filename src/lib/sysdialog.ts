/** Merkt sich, wann ein Systemfenster (Foto-/Dateiauswahl, Drucken, Teilen)
 * geöffnet wurde – die Rückkehr daraus soll keinen Auftakt auslösen. */
let at = 0
export const markSystemDialog = () => {
  at = Date.now()
}
export const lastSystemDialog = () => at
export const clearSystemDialog = () => {
  at = 0
}
