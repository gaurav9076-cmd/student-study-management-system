// frontend/src/components/ServiceWorkerRegistration.js
import React, { useEffect, useState } from 'react';
import DeviceService from '../services/deviceService';

const ServiceWorkerRegistration = () => {
  const [registrationStatus, setRegistrationStatus] = useState('idle'); // idle, requesting, granted, denied, error
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    // Check if service workers are supported
    if ('serviceWorker' in navigator && 'PushManager' in window) {
      setSupported(true);
      registerServiceWorker();
    } else {
      setSupported(false);
    }
  }, []);

  const registerServiceWorker = async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Service Worker registered:', registration);
      
      // Request notification permission
      requestNotificationPermission();
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      setRegistrationStatus('error');
    }
  };

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      console.log('This browser does not support notifications.');
      return;
    }

    setRegistrationStatus('requesting');
    
    try {
      const permission = await Notification.requestPermission();
      
      if (permission === 'granted') {
        console.log('Notification permission granted.');
        setRegistrationStatus('granted');
        subscribeToPush();
      } else {
        console.log('Notification permission denied.');
        setRegistrationStatus('denied');
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      setRegistrationStatus('error');
    }
  };

  const subscribeToPush = async () => {
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array('YOUR_PUBLIC_VAPID_KEY_HERE')
      });
      
      console.log('Push subscription:', subscription);
      
      // Send subscription to backend
      await DeviceService.registerDeviceToken({
        token: subscription.endpoint,
        platform: 'web'
      });
      
      console.log('Subscription sent to server.');
    } catch (error) {
      console.error('Error subscribing to push notifications:', error);
    }
  };

  // Utility function to convert base64 to UInt8Array
  function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/\-/g, '+')
      .replace(/_/g, '/');
  
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
  
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }

  if (!supported) {
    return (
      <div className="alert alert-warning">
        <i className="fas fa-exclamation-triangle"></i> Push notifications are not supported in your browser.
      </div>
    );
  }

  return (
    <div className="alert alert-info">
      {registrationStatus === 'idle' && (
        <span>Initializing notification system...</span>
      )}
      {registrationStatus === 'requesting' && (
        <span>Requesting permission to send notifications...</span>
      )}
      {registrationStatus === 'granted' && (
        <span><i className="fas fa-check-circle"></i> Notifications enabled</span>
      )}
      {registrationStatus === 'denied' && (
        <div>
          <p><i className="fas fa-times-circle"></i> Notifications disabled</p>
          <button className="btn btn-sm btn-primary" onClick={requestNotificationPermission}>
            Enable Notifications
          </button>
        </div>
      )}
      {registrationStatus === 'error' && (
        <span><i className="fas fa-exclamation-circle"></i> Error setting up notifications</span>
      )}
    </div>
  );
};

export default ServiceWorkerRegistration;