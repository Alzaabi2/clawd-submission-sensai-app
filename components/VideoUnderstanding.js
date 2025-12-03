import React, { useState } from "react";
import { View, Button, Text, ActivityIndicator } from "react-native";
import * as ImagePicker from "expo-image-picker";
import {
  GoogleGenAI,
  createUserContent,
  createPartFromUri,
} from "@google/genai";

const ai = new GoogleGenAI({ apiKey: "AIzaSyDNwvGMENmysHkD73RIXtjpeBCP3L5jKzQ" }); // <-- Add your API key here

export default function VideoUnderstanding() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const pickVideo = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      alert("Permission to access media library is required!");
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Videos,
      allowsEditing: false,
      quality: 1,
    });

    if (!pickerResult.canceled && pickerResult.assets.length > 0) {
      handleVideo(pickerResult.assets[0].uri);
    }
  };

  const handleVideo = async (videoUri) => {
    setLoading(true);
    try {
      const myfile = await ai.files.upload({
        file: videoUri,
        config: { mimeType: "video/mp4" },
      });

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: createUserContent([
          createPartFromUri(myfile.uri, myfile.mimeType),
          "Summarize this video. Then create a quiz with an answer key based on the information in this video.",
        ]),
      });

      setResult(response.text);
    } catch (e) {
      setResult("Error: " + e.message);
    }
    setLoading(false);
  };

  return (
    <View style={{ padding: 20 }}>
      <Button title="Pick a Video" onPress={pickVideo} />
      {loading && <ActivityIndicator />}
      {result && <Text selectable>{result}</Text>}
    </View>
  );
}