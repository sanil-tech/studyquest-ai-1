const guardianFields = Object.freeze([
  "full_name", "fullName", "education_level", "grade", "school_year", "school_name", "school",
  "gender", "date_of_birth", "dateOfBirth", "state", "district", "class_name", "country", "profile_picture_url",
]);

export function needsGuardianForProfileEdit({ managed, guardian, inChildMode, body }) {
  return managed && (!guardian || inChildMode) && guardianFields.some((field) => Object.hasOwn(body || {}, field));
}

const displayFields = [
  "id", "app_role", "is_child_account", "nickname", "selected_avatar", "avatar_emoji",
  "profile_picture_url", "selected_creature", "education_level", "school_year",
  "owned_avatar_items", "equipped_avatar_items",
];
const accountFields = [
  "full_name", "username", "student_id", "school_name", "class_name", "gender", "date_of_birth",
  "country", "state", "district",
];
export function childProfileUpdateResult(row, includeAccountFields) {
  return Object.fromEntries([...displayFields, ...(includeAccountFields ? accountFields : [])]
    .filter((field) => row?.[field] !== undefined).map((field) => [field, row[field]]));
}
