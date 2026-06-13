import React, { useCallback } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';

import { colors, typography, spacing, radii, sizes, shadows } from '../../../theme/tokens';

interface ImagePickerSheetProps {
  visible: boolean;
  onClose: () => void;
  onImageSelected: (uri: string) => void;
}

export const ImagePickerSheet = ({
  visible,
  onClose,
  onImageSelected,
}: ImagePickerSheetProps): React.JSX.Element => {
  const pickFromGallery = useCallback(async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        onImageSelected(result.assets[0].uri);
        onClose();
      }
    } catch (error) {
      Alert.alert('Error', 'Could not open image library.');
    }
  }, [onImageSelected, onClose]);

  const takePhoto = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Camera access is required to take photos.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.8,
      });
      if (!result.canceled && result.assets[0]) {
        onImageSelected(result.assets[0].uri);
        onClose();
      }
    } catch (error) {
      Alert.alert('Error', 'Could not open camera.');
    }
  }, [onImageSelected, onClose]);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.handle} />
          <Text style={styles.title}>Add Image</Text>

          <TouchableOpacity style={styles.option} onPress={pickFromGallery} activeOpacity={0.7}>
            <View style={styles.optionIcon}>
              <Ionicons name="images-outline" size={24} color={colors.PRIMARY} />
            </View>
            <View style={styles.optionText}>
              <Text style={styles.optionLabel}>Choose from Gallery</Text>
              <Text style={styles.optionDesc}>Pick an image from your device</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.INK_3} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.option} onPress={takePhoto} activeOpacity={0.7}>
            <View style={styles.optionIcon}>
              <Ionicons name="camera-outline" size={24} color={colors.PRIMARY} />
            </View>
            <View style={styles.optionText}>
              <Text style={styles.optionLabel}>Take a Photo</Text>
              <Text style={styles.optionDesc}>Use your camera to capture</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.INK_3} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={onClose} activeOpacity={0.85}>
            <Text style={styles.cancelLabel}>Cancel</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 18, 34, 0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.SURFACE,
    borderTopLeftRadius: radii.SHEET,
    borderTopRightRadius: radii.SHEET,
    paddingHorizontal: spacing.LG,
    paddingTop: spacing.MD,
    paddingBottom: spacing.XL,
    ...shadows.SHEET,
  },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: radii.PILL,
    backgroundColor: colors.SURFACE_2,
    marginBottom: spacing.BASE,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.INK,
    marginBottom: spacing.LG,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.BASE,
    paddingVertical: spacing.BASE,
    borderBottomWidth: 1,
    borderBottomColor: colors.BORDER,
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: `${colors.PRIMARY}0D`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionText: {
    flex: 1,
  },
  optionLabel: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.INK,
  },
  optionDesc: {
    fontSize: typography.MICRO,
    color: colors.INK_3,
    marginTop: 2,
  },
  cancelButton: {
    height: sizes.BUTTON_HEIGHT,
    borderRadius: radii.PILL,
    borderWidth: 1,
    borderColor: colors.BORDER,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.LG,
  },
  cancelLabel: {
    fontSize: typography.BODY,
    fontWeight: '600',
    color: colors.INK_2,
  },
});
