import { ImageSourcePropType } from 'react-native';
import { Member } from './types';

// Bundled pictures of the seven default members.
export const DEFAULT_PHOTOS: Record<string, ImageSourcePropType> = {
  'default:1': require('../assets/members/1.jpg'),
  'default:2': require('../assets/members/2.jpg'),
  'default:3': require('../assets/members/3.jpg'),
  'default:4': require('../assets/members/4.jpg'),
  'default:5': require('../assets/members/5.jpg'),
  'default:6': require('../assets/members/6.jpg'),
  'default:7': require('../assets/members/7.jpg'),
};

// Names of the default members. Change them here (or in the app via Edit).
export const DEFAULT_MEMBERS: Member[] = [
  { id: 'default-1', name: 'Josh of the Jungle', photo: 'default:1' },
  { id: 'default-2', name: 'Magic Bruce', photo: 'default:2' },
  { id: 'default-3', name: 'Mr. 60%', photo: 'default:3' },
  { id: 'default-4', name: 'Big C', photo: 'default:4' },
  { id: 'default-5', name: 'Hoagie Steve', photo: 'default:5' },
  { id: 'default-6', name: 'Jess the Mess', photo: 'default:6' },
  { id: 'default-7', name: 'Wet C', photo: 'default:7' },
];

export function photoSource(photo: string): ImageSourcePropType {
  return DEFAULT_PHOTOS[photo] ?? { uri: photo };
}
