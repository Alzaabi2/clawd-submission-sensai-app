import React from 'react';
import { View } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';

/**
 * VideoPlayer - A wrapper component for expo-video
 * Replaces the deprecated expo-av Video component with expo-video's VideoView
 * 
 * @param {Object} props
 * @param {Object} props.source - Video source object { uri: string }
 * @param {Object} props.style - Style for the video container
 * @param {string} props.resizeMode - 'contain' | 'cover' | 'stretch'
 * @param {boolean} props.shouldPlay - Whether video should autoplay
 * @param {boolean} props.isLooping - Whether video should loop
 * @param {boolean} props.isMuted - Whether video should be muted
 * @param {boolean} props.useNativeControls - Whether to show native controls
 */
const VideoPlayer = ({
    source,
    style,
    resizeMode = 'contain',
    shouldPlay = false,
    isLooping = false,
    isMuted = true,
    useNativeControls = false,
}) => {
    const videoSource = source?.uri || null;

    const player = useVideoPlayer(videoSource, (player) => {
        player.loop = isLooping;
        player.muted = isMuted;
        if (shouldPlay) {
            player.play();
        }
    });

    if (!videoSource) {
        return <View style={style} />;
    }

    return (
        <VideoView
            style={style}
            player={player}
            contentFit={resizeMode}
            nativeControls={useNativeControls}
        />
    );
};

export default VideoPlayer;

