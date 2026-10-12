export enum ViewLayout {
  Document = 0,
  Grid = 1,
  Board = 2,
  Calendar = 3,
}

export function getViewLayoutLabel(layout: ViewLayout): string {
  switch (layout) {
    case ViewLayout.Document:
      return 'Documento';
    case ViewLayout.Grid:
      return 'Tabla / Grid';
    case ViewLayout.Board:
      return 'Tablero Kanban';
    case ViewLayout.Calendar:
      return 'Calendario';
    default:
      return 'Página';
  }
}
