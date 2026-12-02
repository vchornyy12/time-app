import { Alert } from 'react-native'
import { router } from 'expo-router'

/**
 * GTD: a project always needs a next action. After its step is done, offer to
 * pick the next one in Lists → Projects, as the web project page does.
 */
export function askForNextProjectStep() {
  Alert.alert('Step done', 'This project has no next action now. Choose the next one?', [
    { text: 'Later', style: 'cancel' },
    { text: 'Choose now', onPress: () => router.push({ pathname: '/lists', params: { view: 'projects', at: String(Date.now()) } }) },
  ])
}
