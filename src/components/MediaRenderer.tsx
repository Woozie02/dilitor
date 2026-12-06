import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { Volume2, VolumeX } from 'lucide-react-native';
import { MediaItem } from '../types/media';
import { palette } from '../constants/theme';

interface MediaRendererProps {
  item: MediaItem;
  isActive: boolean;
  priority?: 'high' | 'normal' | 'low';
}

export const MediaRenderer: React.FC<MediaRendererProps> = ({
  item,
  isActive,
  priority = 'normal',
}) => {
  const [isMuted, setIsMuted] = useState<boolean>(true);

  // Setup video player when item is a video
  const player = useVideoPlayer(
    item.mediaType === 'video' && isActive ? item.uri : null,
    (p) => {
      p.loop = true;
      p.muted = isMuted;
      if (isActive) {
        p.play();
      }
    }
  );

  // Ensure playback lifecycle syncs with isActive
  useEffect(() => {
    if (item.mediaType === 'video' && player) {
      if (isActive) {
        player.play();
      } else {
        player.pause();
      }
    }
  }, [isActive, item.mediaType, player]);

  const toggleMute = () => {
    if (player) {
      const nextMuted = !player.muted;
      // eslint-disable-next-line react-hooks/immutability
      player.muted = nextMuted;
      setIsMuted(nextMuted);
    }
  };

  if (item.mediaType === 'video') {
    return (
      <View style={styles.container}>
        {isActive && player ? (
          <>
            <VideoView
              style={styles.media}
              player={player}
              allowsPictureInPicture={false}
              contentFit="cover"
              nativeControls={false}
              fullscreenOptions={{ enable: false }}
            />
            <Pressable
              onPress={toggleMute}
              style={styles.muteButton}
              accessibilityRole="button"
              accessibilityLabel={isMuted ? 'Unmute video' : 'Mute video'}
              hitSlop={10}
            >
              {isMuted ? (
                <VolumeX color={palette.text} size={16} />
              ) : (
                <Volume2 color={palette.text} size={16} />
              )}
            </Pressable>
          </>
        ) : (
          <Image
            source={{ uri: item.uri }}
            style={styles.media}
            contentFit="cover"
            cachePolicy="memory-disk"
            priority={priority}
          />
        )}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: item.uri }}
        style={styles.media}
        contentFit="cover"
        cachePolicy="memory-disk"
        priority={priority}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: '100%',
    backgroundColor: palette.canvasMuted,
    overflow: 'hidden',
  },
  media: {
    width: '100%',
    height: '100%',
  },
  muteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderColor: 'rgba(30, 30, 28, 0.1)',
    borderWidth: 1,
    borderRadius: 999,
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
});
