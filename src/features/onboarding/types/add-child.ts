export type ChildGender = 'male' | 'female' | 'other' | 'prefer_not_to_say';

export interface AddChildForm {
  name: string;
  birthDate: string;
  gender: ChildGender | null;
  birthWeightKg: string;
  birthHeightCm: string;
  avatarUri: string | null;
}

export const EMPTY_ADD_CHILD_FORM: AddChildForm = {
  name: '',
  birthDate: '',
  gender: null,
  birthWeightKg: '',
  birthHeightCm: '',
  avatarUri: null,
};

export const DEMO_CHILD_FORM: AddChildForm = {
  name: 'Aria',
  birthDate: '2026-01-15',
  gender: 'female',
  birthWeightKg: '3.2',
  birthHeightCm: '49',
  avatarUri: null,
};
