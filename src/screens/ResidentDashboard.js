import {
  View,
  Text, StyleSheet
} from 'react-native';

const ResidentDashboard = () => {
  return (
    <View style={styles.container}> 

        <Text>Resident Dashboard</Text> 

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

export default ResidentDashboard;