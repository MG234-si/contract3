// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract MediaSystem {
    struct Media {
        uint256 id;
        string title;
        string imageUrl;
        address owner;
        bool isDeleted;
    }

    Media[] public mediaItems;

    event MediaCreated(uint256 id, string title, string imageUrl, address owner);
    event MediaDeleted(uint256 id);

    function addMedia(string memory _title, string memory _imageUrl) public {
        uint256 newId = mediaItems.length;
        mediaItems.push(Media(newId, _title, _imageUrl, msg.sender, false));
        emit MediaCreated(newId, _title, _imageUrl, msg.sender);
    }

    function deleteMedia(uint256 _id) public {
        require(_id < mediaItems.length, "Invalid ID");
        require(mediaItems[_id].owner == msg.sender, "Not the owner");
        
        mediaItems[_id].isDeleted = true;
        emit MediaDeleted(_id);
    }

    function getAllMedia() public view returns (Media[] memory) {
        return mediaItems;
    }
}