export function accountName(name: string) {
  if (/^Demo Admin$/i.test(name)) return "Administrator";
  if (/^Demo Patient(?: [a-f0-9]{6})?$/i.test(name)) return "Patient";
  return name;
}

export function clinicName(name: string) {
  return name?.replace(/^(Dhaka|Sylhet) Demo Centre$/, "$1 Medical Centre");
}
