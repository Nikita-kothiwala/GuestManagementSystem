import {
  View,
  Text, StyleSheet
} from 'react-native';

const GuardDashboard = () => {
  return (
    <View style={styles.container}> 

        <Text>Guard Dashboard</Text> 

    </View>
  );
}   

const styles = StyleSheet.create({
  container: {
    flex: 1,    
    alignItems: 'center',
    justifyContent: 'center',
  },
});     

export default GuardDashboard;