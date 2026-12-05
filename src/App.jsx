import React from 'react';
import { AppProvider, useApp } from './core/appContext';
import AppShell from './components/AppShell';
import CalculatorDisguise from './components/CalculatorDisguise';
import { DistressModal, PrivacyIntroModal } from './components/SafetyModals';
import HomePage from './pages/HomePage';
import CreatePostPage from './pages/CreatePostPage';
import LearnPage from './pages/LearnPage';
import MythsPage from './pages/MythsPage';
import { CheckInPage, HelplinesPage, PrivacyPage } from './pages/SafetyPages';
import { FriendGuidePage, PreparePage, SafetyPlanPage } from './pages/ToolkitPages';
import { UssdPage, VoicePage } from './pages/VoiceAndUssdPages';
import TutorPage from './pages/TutorPage';
import { HealthHomePage, PeriodTrackerPage, PostpartumPage, PregnancyPage } from './pages/HealthPages';
import RevenuePage from './pages/RevenuePage';
import AuthPage from './pages/AuthPage';
import Goh2Page from './pages/Goh2Page';

function MainRouter() {
  const { camouflaged, route } = useApp();

  if (camouflaged) {
    return <CalculatorDisguise />;
  }

    let page;
    switch (route.page) {
      case 'create_post':
        page = <CreatePostPage />;
        break;
      case 'learn':
        page = <LearnPage />;
        break;
      case 'checkin':
        page = <CheckInPage />;
        break;
      case 'helplines':
        page = <HelplinesPage />;
        break;
      case 'voice':
        page = <VoicePage />;
        break;
      case 'plan':
        page = <SafetyPlanPage />;
        break;
      case 'prepare':
        page = <PreparePage />;
        break;
      case 'friend':
        page = <FriendGuidePage />;
        break;
      case 'myths':
        page = <MythsPage />;
        break;
      case 'ussd':
        page = <UssdPage />;
        break;
      case 'tutor':
        page = <TutorPage />;
        break;
      case 'health':
        page = <HealthHomePage />;
        break;
      case 'period':
        page = <PeriodTrackerPage />;
        break;
      case 'pregnancy':
        page = <PregnancyPage />;
        break;
      case 'postpartum':
        page = <PostpartumPage />;
        break;
      case 'privacy':
        page = <PrivacyPage />;
        break;
      case 'plans':
        page = <RevenuePage />;
        break;
      case 'login':
        page = <AuthPage />;
        break;
      case 'goh2':
        page = <Goh2Page />;
        break;
      case 'home':
      default:
        page = <HomePage />;
        break;
    }

  return (
    <>
      <AppShell>{page}</AppShell>
      <PrivacyIntroModal />
      <DistressModal />
    </>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainRouter />
    </AppProvider>
  );
}
