import { components } from "./api.generated";

type Schemas = components["schemas"];

export type Role = Schemas["Role"];
export type EventType = Schemas["EventType"];
export type UserRead = Schemas["UserRead"];
export type UserCreate = Schemas["UserCreate"];
export type VisitorCreate = Schemas["VisitorCreate"];
export type UserPhotoUpdate = Schemas["UserPhotoUpdate"];
export type UploadResponse = Schemas["UploadResponse"];

export type AccessEventRead = Schemas["AccessEventRead"];
export type AccessPointRead = Schemas["AccessPointRead"];
export type AccessPointCreate = Schemas["AccessPointCreate"];
export type AccessPointUpdate = Schemas["AccessPointUpdate"];
export type AccessPointType = Schemas["AccessPointType"];

export type ReaderRead = Schemas["ReaderRead"];
export type ReaderCreate = Schemas["ReaderCreate"];
export type ReaderUpdate = Schemas["ReaderUpdate"];
export type ReaderStatus = Schemas["ReaderStatus"];
export type ReaderOperationType = Schemas["ReaderOperationType"];

export type CardCredentialRead = Schemas["CardCredentialRead"];
export type CredentialStatus = Schemas["CredentialStatus"];

export type VehicleRead = Schemas["VehicleRead"];
export type VehicleCreate = Schemas["VehicleCreate"];
export type VehicleUpdate = Schemas["VehicleUpdate"];
export type VehicleType = Schemas["VehicleType"];
export type VehicleAccessEventRead = Schemas["VehicleAccessEventRead"];
export type VehicleAccessResult = Schemas["VehicleAccessResult"];
export type VehicleAccessDirection = Schemas["VehicleAccessDirection"];
export type VehicleIdentificationMethod = Schemas["VehicleIdentificationMethod"];
export type VehicleManualCheckDetail = Schemas["VehicleManualCheckDetail"];
export type VehicleManualCheckRequest = Schemas["VehicleManualCheckRequest"];

export type AcademicTermRead = Schemas["AcademicTermRead"];
export type AcademicTermCreate = Schemas["AcademicTermCreate"];
export type AcademicTermUpdate = Schemas["AcademicTermUpdate"];
export type FacultyRead = Schemas["FacultyRead"];
export type FacultyCreate = Schemas["FacultyCreate"];
export type FacultyUpdate = Schemas["FacultyUpdate"];
export type ProgramRead = Schemas["ProgramRead"];
export type ProgramCreate = Schemas["ProgramCreate"];
export type ProgramUpdate = Schemas["ProgramUpdate"];
export type SubjectRead = Schemas["SubjectRead"];
export type SubjectCreate = Schemas["SubjectCreate"];
export type SubjectUpdate = Schemas["SubjectUpdate"];
export type ClassroomRead = Schemas["ClassroomRead"];
export type ClassroomCreate = Schemas["ClassroomCreate"];
export type ClassroomUpdate = Schemas["ClassroomUpdate"];

export type GroupRead = Schemas["GroupRead"];
export type GroupCreate = Schemas["GroupCreate"];
export type GroupUpdate = Schemas["GroupUpdate"];
export type ScheduleBlockRead = Schemas["ScheduleBlockRead"];
export type ScheduleBlockCreate = Schemas["ScheduleBlockCreate"];
export type ScheduleBlockUpdate = Schemas["ScheduleBlockUpdate"];
export type DayOfWeek = Schemas["DayOfWeek"];
export type EnrollmentRead = Schemas["EnrollmentRead"];
export type EnrollmentCreate = Schemas["EnrollmentCreate"];

export type ClassSessionRead = Schemas["ClassSessionRead"];
export type SupervisionSummary = Schemas["SupervisionSummary"];
export type ClassAttendanceEventRead = Schemas["ClassAttendanceEventRead"];
export type ClassAttendanceEventType = Schemas["ClassAttendanceEventType"];
export type AttendanceAlertRead = Schemas["AttendanceAlertRead"];

export type BleAttendanceListSummary = Schemas["BleAttendanceListSummary"];
export type BleAttendanceListDetail = Schemas["BleAttendanceListDetail"];
export type BleAttendanceListCreate = Schemas["BleAttendanceListCreate"];
export type BleAttendanceListUpdate = Schemas["BleAttendanceListUpdate"];
export type BleAttendanceRecordRead = Schemas["BleAttendanceRecordRead"];
export type BleAttendanceStudentCreate = Schemas["BleAttendanceStudentCreate"];

export type AccessMetrics = Schemas["AccessMetricsRead"];
export type VehicleMetricsRead = Schemas["VehicleMetricsRead"];
export type AttendanceMetricsRead = Schemas["AttendanceMetricsRead"];
export type LowAttendanceSession = Schemas["LowAttendanceSession"];
