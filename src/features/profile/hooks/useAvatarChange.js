import { useDispatch, useSelector } from 'react-redux';
import { showAlert } from '@/services/alerts/alertStore';
import {
  canUseCameraDirectly,
  captureAvatar,
  pickAvatar,
  pickerErrorMessage,
} from '@/services/media/photoPicker';
import { changeAvatar } from '@/features/user/store/userSlice';
import { selectProfile } from '@/store/selectors/userSelectors';

// "Change photo": asks camera / gallery / remove, crops to a square and saves it.
// Backing out of the picker is not an error and changes nothing.
// Web changes from mobile: the saved "url" is the small data: URL (`thumbUri`), because a
// blob: URL dies with the tab and the profile is kept across reloads; the real upload finds
// the full-size photo from it (userService.saveAvatar). "Take a photo" is offered only where
// the browser opens the camera (phones, tablets).
export default function useAvatarChange() {
  const dispatch = useDispatch();
  const hasAvatar = Boolean(useSelector(selectProfile)?.avatarUrl);

  const pick = async picker => {
    try {
      const image = await picker();
      if (image) {
        dispatch(changeAvatar(image.thumbUri ?? image.uri));
      }
    } catch (e) {
      showAlert('Profile photo', pickerErrorMessage(e), null, {
        tone: 'warning',
        icon: 'camera',
      });
    }
  };

  return () =>
    showAlert(
      'Profile photo',
      'Pick how you want to set your photo.',
      [
        ...(canUseCameraDirectly()
          ? [{ text: 'Take a photo', onPress: () => pick(captureAvatar) }]
          : []),
        {
          text: canUseCameraDirectly()
            ? 'Choose from gallery'
            : 'Choose a photo',
          onPress: () => pick(pickAvatar),
        },
        ...(hasAvatar
          ? [
              {
                text: 'Remove photo',
                style: 'destructive',
                onPress: () => dispatch(changeAvatar(null)),
              },
            ]
          : []),
        { text: 'Cancel', style: 'cancel' },
      ],
      { icon: 'camera' },
    );
}
