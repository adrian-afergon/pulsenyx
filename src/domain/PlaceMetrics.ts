/**
 * PlaceMetrics value object
 * Domain model wrapping CSV data with placeId
 * Immutable and validated
 */
export class PlaceMetrics {
  readonly placeId: string;
  readonly csvData: string;

  constructor(placeId: string, csvData: string) {
    if (!placeId || placeId.trim().length === 0) {
      throw new Error("PlaceMetrics: placeId cannot be empty");
    }
    if (!csvData || csvData.trim().length === 0) {
      throw new Error("PlaceMetrics: csvData cannot be empty");
    }

    this.placeId = placeId;
    this.csvData = csvData;
  }

  static create(placeId: string, csvData: string): PlaceMetrics {
    return new PlaceMetrics(placeId, csvData);
  }

  toDTO(): PlaceMetricsDTO {
    return {
      placeId: this.placeId,
      csvData: this.csvData,
    };
  }
}

export interface PlaceMetricsDTO {
  placeId: string;
  csvData: string;
}
