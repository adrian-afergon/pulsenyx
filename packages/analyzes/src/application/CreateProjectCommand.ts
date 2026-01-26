/**
 * CreateProjectCommand DTO
 * Input data for creating a project
 */
export interface CreateProjectCommand {
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  metrics: Record<string, number | string>;
}
