# Hospital Management Data Model

Practice task: model a hospital system in MongoDB with Mongoose. Four models: Hospital, Doctor, Patient, MedicalReport. Like the e-commerce task, this is schemas only: no routes, no database connection.

Schema vs model, `ref`, `ObjectId`, `timestamps`, `required`, `default`, `enum`, `populate`, and the `server.js`/`app.js` problems are explained in `README-ecommerce.md`. This one covers what is new here: relationships across hospitals, doctors and patients, and the mistakes worth learning from.

## Layout

```
src/
  app.js
  models/hospitalmanagement/
    hospital.models.js
    doctor.models.js
    patient.models.js
    medicalrecord.models.js
server.js
```

`app.js` and `server.js` are identical to the e-commerce project and have the same two bugs: the missing `.js` extension in the import, and `module.exports` in an ESM file.

## Relationships

```
Hospital ──< Patient     a hospital has many patients      (Patient.admittedIn)
Doctor >──< Hospital     doctors work in many hospitals,
                         hospitals have many doctors       (Doctor.worksInHospitals)
```

These are two different kinds of relationship, and they are stored differently.

**One-to-many (Hospital → Patients).** A patient is admitted in one hospital; a hospital has many patients. The single reference goes on the "many" side: `Patient.admittedIn` holds one Hospital id. The hospital document doesn't need to list its patients, since it could be thousands of ids and would have to be kept in sync.

**Many-to-many (Doctors ↔ Hospitals).** A doctor can work at several hospitals and a hospital employs several doctors. Here you need a list of ids on one side. The model puts it on the doctor: `Doctor.worksInHospitals` is an array of Hospital ids. To find a hospital's doctors you query doctors whose array contains that hospital's id.

Why the doctor holds the array and not the hospital: a doctor works in a handful of places, a hospital employs hundreds. Put the array on the side where it stays short. Arrays inside a document that keep growing are a known MongoDB trap, because documents have a size limit (16 MB) and large arrays slow reads.

## File by file

### `hospital.models.js`

```js
const HospitalSchema = new mongoose.Schema({
    name:         { type: String, required: true },
    addressLine1: { type: String, required: true },
    addressLine2: { type: String },                  // optional: no `required`
    city:         { type: String, required: true },
    pincode:      { type: String, required: true },
    specialization: { type: String, required: true }
}, { timestamps: true })

export const Hospital = mongoose.model("Hospital", HospitalSchema)  // collection: "hospitals"
```

- The address is split into separate fields (line 1, line 2, city, pincode) instead of one string. That lets you query "all hospitals in Srinagar" directly, which a single free-text address can't do cleanly.
- **`pincode` is a String, not a Number.** It is an identifier you never do arithmetic on. Numbers also drop leading zeros, which breaks codes in some countries.
- `specialization` is a single string, so a hospital has exactly one. A multi-specialty hospital would need `[String]`.
- The formatting in this file is inconsistent (mixed indentation). It doesn't affect behaviour, but a formatter like Prettier would fix it.

### `doctor.models.js`

```js
const DoctorSchema = new mongoose.Schema({
    name:          { type: String, required: true },
    salary:        { type: String, required: true },
    qualification: { type: String, required: true },
    experience:    { type: Number, default: 0 },     // years
    worksInHospitals: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Hospital"
        }
    ]
}, { timestamps: true })
```

- **`worksInHospitals: [ { type, ref } ]`** is an *array of references*. The square brackets turn the single-reference pattern into a list. This is the new piece compared to e-commerce, where each reference was a single id.
- **`salary` is a `String`.** That is probably a slip. As a string you can't sort doctors by pay, sum payroll, or filter "above 50000" correctly (`"9000"` sorts after `"50000"` alphabetically). It should be `Number`.
- `experience` defaults to 0 so a new doctor never has an undefined value.

### `patient.models.js`

```js
const PatientSchema = new mongoose.Schema({
    name:         { type: String, require: true },        // typo
    diagonedWith: { type: String, require: true },        // typo, twice
    address:      { type: String, required: true },
    age:          { type: Number, required: true },
    bloodGroup:   { type: String, required: true },
    gender: {
        type: String,
        enum: ["Male", "Female", "Other"],
        required: true
    },
    admittedIn: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Hospital"
    }
}, { timestamps: true })
```

- **`enum` on gender** limits the value to three exact strings, including capitalisation: `"male"` fails. The same tool is used for `status` in the e-commerce order.
- **`admittedIn` isn't `required`**, so a patient record can exist before or after admission. Whether that is right depends on the app: if every patient is always in a hospital, make it required.
- `age` is stored as a number, which goes stale. A real system stores `dateOfBirth` and calculates age when needed. That's a modeling choice worth knowing even if the task keeps it simple.
- **`require: true` is a typo** for `required: true` on `name` and `diagonedWith`. Mongoose ignores unknown options without any warning, so those two fields are not validated at all; an empty patient name would save fine. `diagonedWith` is also a misspelling of `diagnosedWith`.

### `medicalrecord.models.js`

```js
const MedicalReportSchema = new mongoose.Schema({}, { timestamps: true })
export const MedicalReport = mongoose.model("MedicalReport", MedicalReportSchema)
```

The schema is empty: no fields except what Mongoose adds on its own (`_id`, `createdAt`, `updatedAt`). It is a placeholder. Two small things to know:

- The file is named `medicalrecord` but the model is `MedicalReport`. The collection will be `medicalreports`. Pick one word and use it in both places.
- This model is where the relationships would come together. A medical report naturally refers to a patient, the doctor who wrote it, and the hospital, each as a single `ObjectId` reference like the ones above, plus its own fields (diagnosis, notes, date). That would make it the "many" side of three one-to-many relationships.

## Loose ends

- `require` should be `required` on `Patient.name` and `Patient.diagonedWith`.
- `Doctor.salary` should be a `Number`.
- `MedicalReport` is empty.
- The relationship is stored one way only. From a hospital you can't directly read its doctors or patients; you query the other collection by the hospital's id (or use `populate` from the doctor/patient side).
- As with e-commerce, there is no `mongoose.connect`, no `start` script, and the server entry files need the two fixes above before anything runs.
