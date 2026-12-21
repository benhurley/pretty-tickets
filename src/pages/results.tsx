import Ticket from "../components/organisms/ticket";
import { Link, useLocation } from "react-router-dom";
import { Suspense, lazy, useEffect, useState } from 'react';
import { fetchTinyURL } from '../helpers/fetchTinyURL';
import { isValidInput } from '../helpers/isValidInput';
import ShareIcon from '../components/atoms/shareIcon.webp';
import { AddToCalendarButton } from 'add-to-calendar-button-react';
import { Helmet } from 'react-helmet-async';

const Confetti = lazy(() => import('react-confetti'));

export const Results = () => {
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);

    const mode = queryParams.get('mode');
    const showConfetti = queryParams.get('showConfetti');
    const eventName = queryParams.get('eventName');
    const eventSubtitle = queryParams.get('eventSubtitle');
    const eventDescription = queryParams.get('eventDescription');
    const eventDate = queryParams.get('eventDate') || undefined;
    const eventStartTime = queryParams.get('eventStartTime') || undefined;
    const eventEndTime = queryParams.get('eventEndTime') || undefined;
    const eventVenue = queryParams.get('eventVenue') || undefined;
    const eventSection = queryParams.get('eventSection');
    const eventRow = queryParams.get('eventRow');
    const eventSeat = queryParams.get('eventSeat');
    const imgUrl = queryParams.get('imgUrl');
    const ticketColor = queryParams.get('ticketColor');
    const ticketTexture = queryParams.get('ticketTexture');
    const textColor = queryParams.get('textColor');
    const font = queryParams.get('font');
    const gifterName = queryParams.get('gifterName');
    const giftMessage = queryParams.get('giftMessage');

    const recipientPageTitle = mode === "creatorMode" ? 'Share your Pretty Ticket!' : `You've received a Pretty Ticket! Check it out now to prepare for your event.`;

    const [shareBtnCopy, setShareBtnCopy] = useState("Share")
    const [hasCopiedLink, setHasCopiedLink] = useState(false);
    const [tinyURL, setTinyURL] = useState<string | null>(null);
    const [tinyURLStatus, setTinyURLStatus] = useState<"idle" | "loading" | "error">("idle");
    const [hasCopiedTinyURL, setHasCopiedTinyURL] = useState(false);

    const shareURL = window.location.href.replace("creatorMode", "recipientMode");

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(shareURL);
            setHasCopiedLink(true);
        } catch (error) {
            console.error('Error copying link:', error);
            setShareBtnCopy("Couldn't copy link");
        }
    }

    const copyTinyURL = async (url: string) => {
        try {
            await navigator.clipboard.writeText(url);
            setHasCopiedTinyURL(true);
        } catch (error) {
            // Clipboard writes can be refused after an await (e.g. Safari); the link is still shown to copy by hand.
            console.error('Error copying TinyURL:', error);
        }
    }

    const handleCreateTinyURL = async () => {
        setTinyURLStatus("loading");
        const url = await fetchTinyURL(shareURL);
        if (url) {
            setTinyURL(url);
            setTinyURLStatus("idle");
            copyTinyURL(url);
        } else {
            setTinyURLStatus("error");
        }
    }

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const buttonClass = "bg-white mx-auto px-6 py-1 rounded-2xl text-md shadow-xl transform hover:scale-105 transition-transform duration-300 disabled:scale-100";

    const ShareCTA = () => {
        return (
            <div className='flex flex-col gap-3 mx-auto my-2 pb-3 min-w-[250px]'>
                {!hasCopiedLink
                    ? <button className={buttonClass} onClick={handleCopyLink}>
                        {shareBtnCopy === "Share" && <div className='inline-block pr-2'>
                            <img src={ShareIcon} className="-mb-1" width={18} alt="share icon" />
                        </div>}
                        <div className='inline-block'>
                            <p className='text-md font-bold'>{shareBtnCopy}</p>
                        </div>
                    </button>
                    : <button className={buttonClass} onClick={handleCopyLink}><span className='px-6 font-bold'>Link copied to clipboard ✔</span></button>}
                {!tinyURL
                    ? <button className={`${buttonClass} text-sm`} disabled={tinyURLStatus === "loading"} onClick={handleCreateTinyURL}>
                        {tinyURLStatus === "loading" ? "Creating TinyURL…" : tinyURLStatus === "error" ? "Couldn't create TinyURL. Try again" : "Or create a short TinyURL"}
                    </button>
                    : <button className={`${buttonClass} text-sm`} onClick={() => copyTinyURL(tinyURL)}>
                        {hasCopiedTinyURL ? <span className='px-6'>TinyURL copied ✔ {tinyURL}</span> : tinyURL}
                    </button>}
            </div>
        )
    }

    const ThankYouModule = () => {
        return (<>
            <p className="text-md lg:text-lg font-extrabold leading-tight text-gray-800 mt-4 mx-auto text-center">Thanks for using Pretty Tickets<span className="text-[10px] absolute -mt-1">™</span></p>
            <div className="flex items-center justify-center md:col-span-2 pt-1 mt-2 mb-4 font-bold">
                <a className="bg-blue-100 px-4 py-1 rounded-2xl text-md shadow-xl transform hover:scale-105 transition-transform duration-300 mx-auto" href="https://pay.justben.fyi" target="_blank" rel="noreferrer">
                    Buy coffee for the dev ☕ 
                </a>
            </div>
        </>)
    }

    return (
        <div>
            <Helmet>
                <title>{recipientPageTitle}</title>
                <meta property="og:title" content={recipientPageTitle} />
                <meta property="og:description" content={recipientPageTitle} />
            </Helmet>
            <div className='min-h-screen bg-gradient-to-br from-blue-300 to-pink-200 bg-opacity-50 pb-20'>
                {showConfetti && (
                    <Suspense fallback={null}>
                        <Confetti
                            run={showConfetti === "true"}
                            width={window.innerWidth}
                            height={window.innerHeight}
                            numberOfPieces={200}
                        />
                    </Suspense>
                )}
                <div className="flex flex-col md:flex-row items-center justify-center px-2 py-[10%] sm:py-[6%] lg:px-10 lg:max-w-[1440px] lg:mx-auto mt-2 sm:mt-0">
                    <div className="flex-1 md:w-1/2 flex flex-col items-center md:items-start justify-center px-4 py-6 sm:py-20 md:pt-0 z-10">
                        <p className="absolute top-16 md:top-20 left-6 sm:left-10 text-sm mr-auto text-gray-800 font-bold"><Link className="hover:underline" to="/">{`Back to Homepage`}</Link></p>
                        <>
                            {mode === "creatorMode" &&
                                <>
                                    <div style={{ background: '#c6ecd9' }} className='rounded-xl shadow-2xl bg-white px-3 sm:px-4 mx-auto mt-10 sm:my-10 sm:mt-0'>
                                        <p className="text-xl md:text-2xl font-bold leading-tight text-gray-800 my-4 mx-auto text-center px-4 lg:px-6">{hasCopiedLink || hasCopiedTinyURL ? "Paste the link to send your ticket:" : "Your ticket is ready to send!"}</p>
                                        <ShareCTA />
                                        {(hasCopiedLink || hasCopiedTinyURL) && <ThankYouModule />}
                                    </div>
                                </>
                            }
                            <div className='rounded-xl shadow-2xl bg-white p-6 mx-auto max-w-[575px] mt-8 sm:mt-0'>
                                <h1 className="text-xl md:text-2xl lg:text-3xl font-extrabold leading-tight text-gray-800 mx-auto text-center">{gifterName} sent you a ticket!</h1>
                                {isValidInput(giftMessage) && <div className='md:px-6 mt-6 mb-2'>
                                    <p>{giftMessage}</p>
                                </div>}
                            </div>
                        </>
                    </div>
                    <div className="flex-1 md:w-1/2">
                        <div className='mx-4 md:pt-[60px]'>
                            <Ticket
                                eventName={eventName}
                                eventSubtitle={eventSubtitle}
                                eventDescription={eventDescription}
                                eventDate={eventDate}
                                eventStartTime={eventStartTime}
                                eventEndTime={eventEndTime}
                                eventVenue={eventVenue}
                                eventSection={eventSection}
                                eventRow={eventRow}
                                eventSeat={eventSeat}
                                imgUrl={imgUrl}
                                ticketColor={ticketColor}
                                ticketTexture={ticketTexture}
                                textColor={textColor}
                                font={font}
                            />
                            <div className="flex justify-center mt-6">
                                {isValidInput(eventDate) && <AddToCalendarButton
                                    name={eventName || "Event from prettytickets.com"}
                                    description={isValidInput(eventDescription) ? `${eventDescription} [url]${window.location}|URL Text[/url]` : undefined}
                                    options={['Apple', 'Google', 'Microsoft365', 'MicrosoftTeams', 'Outlook.com', 'Yahoo']}
                                    location={isValidInput(eventVenue) ? eventVenue : undefined}
                                    startDate={eventDate}
                                    startTime={isValidInput(eventStartTime) ? eventStartTime : "00:00"}
                                    endTime={isValidInput(eventEndTime) ? eventEndTime : "23:59"}
                                    timeZone="currentBrowser"
                                    buttonStyle='round'
                                    listStyle='overlay'
                                    styleLight="--btn-text: #000;"
                                />}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
