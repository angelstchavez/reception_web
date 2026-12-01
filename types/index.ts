import { components } from "./api.generated";

type Schemas = components["schemas"];

export type Role = Schemas["Role"];
export type EventType = Schemas["EventType"];
export type UserRead = Schemas["UserRead"];
export type UserCreate = Schemas["UserCreate"];
export type AccessEventRead = Schemas["AccessEventRead"];
export type AccessPointRead = Schemas["AccessPointRead"];
export type AccessMetrics = Schemas["AccessMetricsRead"];
