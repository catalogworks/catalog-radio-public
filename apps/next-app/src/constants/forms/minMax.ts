const ONE_MB = 1024 * 1024;

// Records
export const MIN_IMG_WIDTH = 1000; // PX
export const MAX_IMG_WIDTH = 8000; // PX
export const MAX_FILE_SIZE_ARWTWORK = 25; // MB
export const MAX_FILE_SIZE_ARWTWORK_IN_BYTES = 25 * ONE_MB; // 26,214,400 BYTES
export const MAX_FILE_SIZE_AUDIO = 600; // MB
export const MAX_FILE_SIZE_AUDIO_IN_BYTES = 600 * ONE_MB; // 629,145,600 BYTES
export const MIN_TITLE_LENGTH = 1;
export const MAX_TITLE_LENGTH = 300;
export const MIN_PRICE = 0; // USD
export const MAX_PRICE = 999.99; // USD
export const MAX_DESCRIPTION_LENGTH = 10000;
export const MIN_TAGS_PER_RELEASE = 1;
export const MAX_TAGS_PER_RELEASE = 4;
export const MAX_ARTISTS_SEARCH_RESULTS = 4;
export const MIN_ARTISTS_PER_RELEASE = 1;
export const MAX_ARTISTS_PER_RELEASE_FOR_LABEL = 5;
export const MAX_ARTISTS_PER_RELEASE_FOR_ARTIST = 4;
export const MIN_ARTISTS_PER_TRACK = 1;
export const MAX_ARTISTS_PER_TRACK_FOR_LABEL = 5;
export const MAX_ARTISTS_PER_TRACK_FOR_ARTIST = 4;
export const MIN_ARTIST_NAME_LENGTH = 1;
export const MAX_TAGS_PER_TRACK = 2;
export const MIN_RELEASE_LENGTH = 1;
export const MAX_RELEASE_LENGTH = 50;
export const MAX_COMPILATION_LENGTH = 100;
export const MIN_BPM = 0;
export const MAX_BPM = 300;
export const MAX_COLLABORATORS = 50;

// Profiles
export const MIN_USER_NAME_LENGTH = 1;
export const MAX_USER_NAME_LENGTH = 100;
export const MIN_USER_HANDLE_LENGTH = 3;
export const MAX_USER_HANDLE_LENGTH = 30;
export const MAX_USER_BIO_LENGTH = 350;
export const MAX_AVATAR_FILE_SIZE = 15; // MB
export const MAX_AVATAR_FILE_SIZE_IN_BYTES = MAX_AVATAR_FILE_SIZE * ONE_MB; // 15 MB
const MAX_PROFILE_HEADER_FILE_SIZE = 10; // MB
export const MAX_PROFILE_HEADER_FILE_SIZE_IN_BYTES =
  MAX_PROFILE_HEADER_FILE_SIZE * ONE_MB; // 10 MB
