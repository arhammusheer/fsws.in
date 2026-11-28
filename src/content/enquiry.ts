/**
 * The choices on the enquiry form. One list, read by the form, the API route
 * (which accepts only these values) and the analytics types (enquiry_sent and
 * enquiry_received carry the stream and urgency value, never anything typed).
 *
 * Every field is optional. Labels are the visitor's words, not a claim.
 */

export const enquiryStreams = [
  { value: "boiler_ash", label: "Boiler ash" },
  { value: "etp_sludge", label: "ETP sludge (non-hazardous)" },
  { value: "canteen_garden", label: "Canteen, garden or housekeeping waste" },
  { value: "scrap", label: "Scrap to sell" },
  { value: "recyclables", label: "Paper, plastics or film for recycling" },
  { value: "electronics", label: "Electronic equipment or batteries" },
  { value: "other", label: "Several streams, or something else" },
] as const;

export const enquiryLocations = [
  { value: "sidcul_haridwar", label: "SIDCUL Haridwar" },
  { value: "haridwar_district", label: "Elsewhere in Haridwar district" },
  { value: "uttarakhand", label: "Elsewhere in Uttarakhand" },
  { value: "outside_uttarakhand", label: "Outside Uttarakhand" },
] as const;

export const enquiryVolumes = [
  { value: "under_1t", label: "Under 1 tonne a month" },
  { value: "1_10t", label: "1 to 10 tonnes a month" },
  { value: "10_50t", label: "10 to 50 tonnes a month" },
  { value: "over_50t", label: "Over 50 tonnes a month" },
  { value: "one_off", label: "A one-off lot" },
  { value: "not_sure", label: "Not sure yet" },
] as const;

export const enquiryUrgencies = [
  { value: "two_weeks", label: "Within two weeks" },
  { value: "month", label: "Within a month" },
  { value: "quarter", label: "Within three months" },
  { value: "comparing", label: "Comparing options" },
] as const;

type Values<T extends readonly { value: string }[]> = T[number]["value"];

export type EnquiryStream = Values<typeof enquiryStreams>;
export type EnquiryLocation = Values<typeof enquiryLocations>;
export type EnquiryVolume = Values<typeof enquiryVolumes>;
export type EnquiryUrgency = Values<typeof enquiryUrgencies>;

/** Tuples of the values, for z.enum. */
export const valuesOf = <T extends readonly { value: string }[]>(list: T) =>
  list.map((o) => o.value) as unknown as [Values<T>, ...Values<T>[]];

export const labelOf = (list: readonly { value: string; label: string }[], value?: string) =>
  list.find((o) => o.value === value)?.label;
