import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

const SIZE = 256;

/**
 * Let the user pick a photo, then centre-crop and shrink it to a small square JPEG.
 * Returns a data URI (roughly 20–40 KB) that is stored straight in Firestore,
 * so no Firebase Storage bucket is needed. Returns null if the user cancels.
 */
export async function pickMemberPhoto(): Promise<string | null> {
  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 1,
  });
  const asset = res.canceled ? null : res.assets[0];
  if (!asset) return null;

  const side = Math.min(asset.width, asset.height);
  const ctx = ImageManipulator.manipulate(asset.uri);
  if (side > 0 && asset.width !== asset.height) {
    ctx.crop({ originX: (asset.width - side) / 2, originY: (asset.height - side) / 2, width: side, height: side });
  }
  ctx.resize({ width: SIZE, height: SIZE });
  const image = await ctx.renderAsync();
  const out = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.6, base64: true });
  if (!out.base64) throw new Error('Could not read the photo');
  return `data:image/jpeg;base64,${out.base64}`;
}
