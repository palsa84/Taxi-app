import { JSX, useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Modal, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from 'react-native-vector-icons/FontAwesome';
import { widthPercentageToDP as wp, heightPercentageToDP as hp } from 'react-native-responsive-screen';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MapView, { PROVIDER_GOOGLE, Marker, Polyline } from "react-native-maps";
import GooglePlacesTextInput, { Place } from 'react-native-google-places-textinput';
import api from './API';
import Geolocation from '@react-native-community/geolocation';
import { StackNavigationProp } from '@react-navigation/stack';
import { useNavigation, ParamListBase } from '@react-navigation/native';

function MainMap(): JSX.Element {
    // ...
    console.log("--Main_Map()");

    const navigation = useNavigation<StackNavigationProp<ParamListBase>>();


    const [loading, setLoading] = useState(false);
    const [selectedLatLng, setSelectedLatLng] = useState({
        latitude: 0, longitude: 0
    })

    const [selectedAddress, setSelectedAddress] = useState('');
    const [startAddr, setStartAddr] = useState('');
    const [endAddr, setEndAddr] = useState('');
    const mapRef: any = useRef(null);

    const callTaxi = async () => {
        let userId = await AsyncStorage.getItem("userId") || "";
        let startAddr1 = startAddr;
        let endAddr1 = endAddr;

        let startLat = `${marker1.latitude}`;
        let startLng = `${marker1.longitude}`;
        let endLat = `${marker2.latitude}`;
        let endLng = `${marker2.longitude}`;

        if (!(startAddr && endAddr)) {
            Alert.alert("알림", "출발지/도착지가 모두 입력되어야합니다.", [
                { text: "확인", style: 'cancel' }
            ]);
            return;
        }

        api.call(userId, startLat, startLng, startAddr1, endLat, endLng, endAddr1)
            .then(response => {
                let { code, message } = response.data[0];
                let title = "알림";
                if (code == 0) {
                    navigation.navigate("Main_List");
                }
                else {
                    title = "오류";
                }
                Alert.alert(title, message, [
                    { text: "확인", style: "cancel" }
                ])

            })
            .catch(err => {
                console.log(JSON.stringify(err));

            });
    }

    const [initialRegion, setInitialRegion] = useState({
        latitude: 37.5666612,
        longitude: 126.9783785,
        latitudeDelta: 0.0992,
        longitudeDelta: 0.0421
    })
    const [showBtn, setShowBtn] = useState(false);

    const apiKey = "";
    // const placeTypes = 'geocode';
    const placeComponents = 'ko';

    const handleLongPress = async (event: any) => {
        const { coordinate } = event.nativeEvent;

        setSelectedLatLng(coordinate);

        setLoading(true);
        api.geoCoding(coordinate, apiKey)
            .then(response => {
                console.log(coordinate)
                console.log(response)
                console.log('check 1')
                if (response.data.results && response.data.results.length > 0) {
                    setSelectedAddress(response.data.results[0].formatted_address);
                    console.log('check 2')
                    setShowBtn(true);
                } else {
                    setSelectedAddress('주소 정보를 찾을 수 없습니다.');
                    console.log(selectedAddress);
                    console.log('check 3')


                    setShowBtn(false);
                }
                setLoading(false);
            })
            .catch(err => {
                console.log("GeoCoding Error: ", JSON.stringify(err));
                setLoading(false);
                setShowBtn(false);
            });
    }


    const handleAddMarker = (title: '출발지' | '도착지') => {
        console.log(selectedAddress);


        if (selectedAddress && selectedLatLng.latitude !== 0) {
            if (title === "출발지") {
                setMarker1(selectedLatLng);
                setStartAddr(selectedAddress)
            } else {
                setMarker2(selectedLatLng);
                setEndAddr(selectedAddress);
            }
            setShowBtn(false);
            setSelectedLatLng({ latitude: 0, longitude: 0 });
        }
    }


    // const handlePlaceSelect = (place: any) => {
    //     console.log('Selected place:', place);

    //     // Access detailed place information 
    //     console.log('Selected place:', place);
    // };

    const handleError = (error: any) => {
        console.error('API error:', error);
    };

    const [marker1, setMarker1] = useState({ latitude: 0, longitude: 0 });

    const [marker2, setMarker2] = useState({ latitude: 0, longitude: 0 });

    if (marker1.latitude != 0 && marker2.latitude != 0) {
        if (mapRef.current) {
            mapRef.current.fitToCoordinates([marker1, marker2], {
                edgePadding: { top: 120, right: 50, bottom: 50, left: 50 },
                animated: true
            })
        }
    }
    const handlePlaceSelect = (place: Place, type: 'start' | 'end') => {
        console.log("선택된 장소: ", place.details);

        const details = place.details;

        if (details) {
            let lat = details.location.latitude;
            let lng = details.location.longitude;
            console.log("check 7");


            if (type === "start") {
                console.log("check 8");

                setMarker1({ latitude: lat, longitude: lng });
                setStartAddr(details.formattedAddress);
                if (marker2.latitude === 0 && marker2.longitude === 0) {
                    console.log("check 9");

                    setInitialRegion({
                        latitude: lat, longitude: lng,
                        latitudeDelta: 0.0073, longitudeDelta: 0.0064
                    });
                }
            } else {
                console.log("check 10");

                setMarker2({ latitude: lat, longitude: lng });
                setEndAddr(details.formattedAddress);
                if (marker1.latitude === 0 && marker1.longitude === 0) {
                    setInitialRegion({
                        latitude: lat, longitude: lng,
                        latitudeDelta: 0.0073, longitudeDelta: 0.0064
                    });
                }
            }
        }
    };

    const setMyLocation = () => {
        console.log("check 11");

        setLoading(true);
        Geolocation.getCurrentPosition((position) => {
            const { latitude, longitude } = position.coords;
            console.log("check 12");


            let coords = { latitude, longitude };
            setMarker1(coords);
            setInitialRegion({ latitude: 0, longitude: 0, latitudeDelta: 0, longitudeDelta: 0 });
            setInitialRegion({
                latitude: latitude, longitude: longitude,
                latitudeDelta: 0.0073, longitudeDelta: 0.0064
            })
            api.geoCoding(coords, apiKey)
                .then(response => {
                    console.log("check 13");
                    let addr = response.data.results[0].formatted_address;
                    setStartAddr(addr);
                    setLoading(false);
                })
                .catch(err => {
                    console.log("check 14");
                    console.log(JSON.stringify(err));
                    setLoading(false);
                })
        },
            (error) => {
                setLoading(false);
                console.log("Geolocation 오류 / error = " + JSON.stringify(error));

            }, {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 1000
        })
    }
    useEffect(() => {
        if (marker1.latitude !== 0 && marker2.latitude !== 0) {
            if (mapRef.current) {
                mapRef.current.fitToCoordinates([marker1, marker2], {
                    edgePadding: { top: 120, right: 50, bottom: 50, left: 50 },
                    animated: true
                });
            }
        }
    }, [marker1, marker2]);


    return (
        <SafeAreaView style={styles.container}>

            {/* 지도 */}
            <MapView style={styles.container} provider={PROVIDER_GOOGLE} region={initialRegion} ref={mapRef}
                onLongPress={handleLongPress}
                onPress={() => { setShowBtn(false) }}>
                <Marker coordinate={marker1} title="출발 위치" />
                <Marker coordinate={marker2} title="도착 위치" pinColor="blue" />
                {marker1.latitude != 0 && marker2.latitude != 0 && (
                    <Polyline
                        coordinates={[marker1, marker2]}
                        strokeColor="blue"
                        strokeWidth={3} />
                )}
            </MapView>

            <View style={{ position: 'absolute', width: '100%', height: '100%', padding: 10 }}>
                <View style={{ position: 'absolute', padding: wp(2) }}>
                    <View style={{ width: wp(75) }}>
                        <GooglePlacesTextInput
                            apiKey={apiKey}
                            placeHolderText='출발지 검색'
                            onPlaceSelect={(place) => handlePlaceSelect(place, 'start')}
                            onError={handleError}
                            fetchDetails={true}
                            style={autocompleteStyles}
                            languageCode={placeComponents}
                            value={startAddr}
                            onTextChange={(text: string) => setStartAddr(text)}
                            detailsFields={[
                                'addressComponents',
                                'formattedAddress',
                                'location',
                                'viewport',
                                'photos',
                                'types'
                            ]}
                        />
                    </View>

                    <View style={{ width: wp(75), marginTop: 10, zIndex: 5 }}>
                        <GooglePlacesTextInput
                            apiKey={apiKey}
                            placeHolderText='도착지 검색'
                            onPlaceSelect={(place) => handlePlaceSelect(place, 'end')}
                            onError={handleError}
                            fetchDetails={true}
                            style={autocompleteStyles}
                            languageCode={placeComponents}
                            value={endAddr}
                            onTextChange={(text: string) => setEndAddr(text)}
                            detailsFields={[
                                'addressComponents',
                                'formattedAddress',
                                'location',
                                'viewport',
                                'photos',
                                'types'
                            ]}
                        />
                    </View>
                </View>
                <TouchableOpacity style={[styles.button, { position: 'absolute', width: wp(18), top: wp(2), right: wp(2), height: 90, justifyContent: 'center' }]}
                    onPress={callTaxi}
                >
                    <Text style={styles.buttonText}>호출</Text>
                </TouchableOpacity>
            </View>
            {/* 내 위치 */}
            <TouchableOpacity style={[{ position: 'absolute', bottom: 20, right: 20 }]}
                onPress={setMyLocation}>
                <Icon name='crosshairs' size={40} color={'#3498db'} />
            </TouchableOpacity>

            {showBtn && <View style={{ position: 'absolute', top: hp(50) - 45, left: wp(50) - 75, height: 90, width: 150 }}>
                <TouchableOpacity style={[styles.button, { flex: 1, marginVertical: 1 }]}
                    onPress={() => handleAddMarker("출발지")}
                >
                    <Text style={styles.buttonText}>출발지로 등록</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, { flex: 1, marginVertical: 1 }]}
                    onPress={() => handleAddMarker("도착지")}
                >
                    <Text style={styles.buttonText}>도착지로 등록</Text>
                </TouchableOpacity>
            </View>
            }

            <Modal transparent={true} visible={loading}>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Icon name="spinner" size={50} color="blue" />
                    <Text style={{ backgroundColor: "white", color: "black", height: 20 }}>Loading..</Text>
                </View>
            </Modal>
        </SafeAreaView>
    )

}
const autocompleteStyles = StyleSheet.create({
    container: {
        width: '100%',
        marginHorizontal: 0,
    },
    input: {
        height: 45,
        borderColor: '#ccc',
        borderRadius: 8,
    },
    suggestionsContainer: {
        backgroundColor: '#ffffff',
        maxHeight: 250,
    },
    suggestionItem: {
        padding: 15,
    },
    loadingIndicator: {
        color: '#999',
    },
    placeholder: {
        color: '#999',
    }

})
const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%'
    },
    button: {
        backgroundColor: '#3498db',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5
    },
    buttonDisable: {
        width: "70%",
        backgroundColor: 'gray',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 5
    },
    buttonText: {
        color: 'white',
        fontSize: 16,
        textAlign: 'center'
    },
    input: {
        height: 40,
        borderWidth: 2,
        borderColor: 'gray',
        marginVertical: 1,
        padding: 10
    }

})

export default MainMap;