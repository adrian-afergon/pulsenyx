/**
 * CreateProjectCommand DTO
 * Input data for creating a project
 *
 * @property {string} name - Project name (non-empty string)
 * @property {string} description - Project description (non-empty string)
 * @property {number} latitude - Geographic latitude (-90 to 90)
 * @property {number} longitude - Geographic longitude (-180 to 180)
 * @property {Record<string, number | string>} metrics - Flat metrics data with string keys and number/string values
 *
 * @example
 * const command: CreateProjectCommand = {
 *   name: "My Project",
 *   description: "A sample project",
 *   latitude: 40.7128,
 *   longitude: -74.006,
 *   metrics: {
 *     temperature: 25,
 *     humidity: "60%",
 *     pressure: 1013
 *   }
 * };
 */
export interface CreateProjectCommand {
  projectId: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  metrics: Record<string, number | string>;
}
